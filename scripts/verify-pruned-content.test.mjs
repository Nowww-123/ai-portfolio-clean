import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, resolve } from 'node:path'
import test, { after, before } from 'node:test'
import { promisify } from 'node:util'

const HOST = '127.0.0.1'
const PORT = 4179
const BASE_URL = `http://${HOST}:${PORT}`
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const execFileAsync = promisify(execFile)

let server
let chromeProfile

const DIST_ROOT = resolve('dist')
const CONTENT_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
}

async function renderPage(pathname) {
  const { stdout } = await execFileAsync(
    CHROME,
    [
      '--headless=new',
      '--disable-background-networking',
      '--disable-component-update',
      '--disable-gpu',
      '--disable-sync',
      '--hide-scrollbars',
      '--host-resolver-rules=MAP * 127.0.0.1, EXCLUDE 127.0.0.1',
      '--no-default-browser-check',
      '--no-first-run',
      `--user-data-dir=${chromeProfile}`,
      '--virtual-time-budget=1500',
      '--dump-dom',
      `${BASE_URL}${pathname}`,
    ],
    { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, timeout: 30_000 },
  )
  return stdout
}

before(async () => {
  chromeProfile = mkdtempSync(join(tmpdir(), 'ai-portfolio-chrome-'))
  server = createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', BASE_URL).pathname)
    const relativePath = pathname === '/' ? 'index.html' : pathname.slice(1)
    const filePath = resolve(DIST_ROOT, relativePath)

    if (filePath !== DIST_ROOT && !filePath.startsWith(`${DIST_ROOT}/`)) {
      response.writeHead(403).end()
      return
    }

    try {
      const body = readFileSync(filePath)
      response.writeHead(200, {
        'Content-Type': CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream',
      })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise((resolveListen, reject) => {
    server.once('error', reject)
    server.listen(PORT, HOST, resolveListen)
  })
})

after(async () => {
  if (server?.listening) await new Promise((resolveClose) => server.close(resolveClose))
  if (chromeProfile) rmSync(chromeProfile, { recursive: true, force: true })
})

test('home renders only retained employment and project content', async () => {
  const home = await renderPage('/')

  assert.doesNotMatch(home, /网易|NETEASE|One2X|ONE2X|Medeo|MEDEO/)
  assert.doesNotMatch(home, /内容与活动|CONTENT &amp; CAMPAIGN|id="events"/)

  const experiences = [
    ...home.matchAll(/<article class="experience-item">([\s\S]*?)<\/article>/g),
  ].map((match) => match[1])
  assert.equal(experiences.length, 2)
  assert.match(experiences[0], /item-number">01<\/span>[\s\S]*西影 · AI 创作运营/)
  assert.match(experiences[1], /item-number">02<\/span>[\s\S]*MCN · 编导与电商内容/)

  assert.match(home, /project-card__index">01 \/ 02<[\s\S]*《洄游笔记》/)
  assert.match(home, /project-card__index">02 \/ 02<[\s\S]*《影谱》/)
})

test('deleted project route is unavailable', async () => {
  assert.match(await renderPage('/#/works/ai-mv-workflow'), /Project not found\./)
})

test('retained detail navigation excludes the removed section', async () => {
  const detail = await renderPage('/#/works/huiyou-notes')
  assert.match(detail, /《洄游笔记》/)
  assert.doesNotMatch(detail, /内容与活动|ai-mv-workflow/)
})
