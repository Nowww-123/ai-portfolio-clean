# Portfolio Content Pruning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce an independent portfolio site that preserves the original presentation while removing the NetEase and One2X employment records, the NetEase AI MV workflow, and the complete Content & Campaign section.

**Architecture:** Keep the existing Vite, React, and TypeScript application and prune content at its two existing ownership boundaries: home-page JSX in `src/App.tsx` and project data in `src/works.ts`. Keep hash routing and detail navigation unchanged so they automatically operate on the smaller `ALL_DETAIL_WORKS` collection.

**Tech Stack:** React 19, TypeScript 6, Vite 8, Node.js built-in test runner, Google Chrome headless mode

**Spec:** `e134334:docs/superpowers/specs/2026-11-20-portfolio-content-pruning-design.md`

## Global Constraints

- Do not modify or deploy the original GitHub Pages site.
- Preserve existing typography, colors, animation, media playback, hash routing, responsive behavior, and base-path handling.
- Keep all six AI Video projects, `huiyou-notes`, `filmspectrum`, both Product Planning projects, Xi'an Film Studio, and MCN.
- Remove the Content & Campaign navigation, section, records, and detail routes as one unit.
- Retain unreferenced public media to keep the change reversible.
- Do not add runtime dependencies.

---

### Task 1: Add Content-Pruning Regression Coverage

**Files:**
- Create: `scripts/verify-pruned-content.test.mjs`
- Modify: `package.json:7-13`

**Interfaces:**
- Consumes: A production build served at `http://127.0.0.1:4179/`.
- Produces: `npm run test:content`, a browser-level Node test command that fails while removed content is rendered and passes only when retained records, numbering, and deleted-route behavior are correct.

- [ ] **Step 1: Write the failing browser-level content test**

Create a Node test that builds the site, serves `dist` on port `4179`, renders the application with the installed Google Chrome binary in headless mode, and checks real DOM output. The test must cover:

```js
test('home renders only retained employment and project content', () => {
  const home = renderPage('/')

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

test('deleted project route is unavailable', () => {
  assert.match(renderPage('/#/works/ai-mv-workflow'), /Project not found\./)
})

test('retained detail navigation excludes the removed section', () => {
  const detail = renderPage('/#/works/huiyou-notes')
  assert.match(detail, /《洄游笔记》/)
  assert.doesNotMatch(detail, /内容与活动|ai-mv-workflow/)
})
```

The helper uses `node:child_process` to run the production build and Chrome, a small read-only Node HTTP server for `dist`, `before`/`after` hooks for lifecycle management, and a temporary Chrome profile removed during teardown.

- [ ] **Step 2: Add the test command**

Update `package.json` scripts to include:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build && node scripts/copy-public.mjs",
    "lint": "eslint .",
    "test:content": "npm run build && node --test scripts/verify-pruned-content.test.mjs",
    "preview": "vite preview"
  }
}
```

- [ ] **Step 3: Run the test and confirm the baseline failure**

Run: `npm run test:content`

Expected: FAIL because the rendered home page still contains `网易` and four employment entries, and the deleted project route still renders a project page.

- [ ] **Step 4: Commit the failing regression test**

```bash
git add package.json scripts/verify-pruned-content.test.mjs docs/superpowers/plans/2026-11-20-portfolio-content-pruning.md
git commit -m "test: cover portfolio content pruning"
```

---

### Task 2: Prune Employment, Project, And Campaign Content

**Files:**
- Modify: `src/App.tsx:6-12,175-180,260-330,412-423`
- Modify: `src/DetailPage.tsx:52-65`
- Modify: `src/works.ts:280-385,466-560`

**Interfaces:**
- Consumes: Existing `Work` records and the source-integrity test from Task 1.
- Produces: A home page with two employment records and three project categories; `VIBE_CODING` with two records; `ALL_DETAIL_WORKS` containing only retained projects.

- [ ] **Step 1: Remove the campaign collection from home-page imports and navigation**

Set the import and navigation to:

```tsx
import {
  AI_VIDEOS,
  VIBE_CODING,
  PRODUCT_DOCS,
  type Work,
} from './works'

<div className="nav-links">
  <a href="#works">AI 视频</a>
  <a href="#vibe">Vibe Coding</a>
  <a href="#planning">产品策划</a>
</div>
```

- [ ] **Step 2: Replace the experience list with the two retained entries**

Delete the NetEase and One2X `<article>` blocks. Change the Xi'an Film Studio number from `02` to `01`, and change the MCN number from `04` to `02`:

```diff
// Xi'an Film Studio
- <span className="item-number">02</span>
+ <span className="item-number">01</span>

// MCN
- <span className="item-number">04</span>
+ <span className="item-number">02</span>
```

- [ ] **Step 3: Remove the complete Content & Campaign section**

Delete the entire section bounded by:

```tsx
{/* PART 4：活动策划 */}
<section className="section events-section" id="events">
  <ProjectCategory
    part="04 // CONTENT & CAMPAIGN"
    title={<>内容与<span>活动策划</span></>}
    intro="从体验设计、内容机制到全域传播，让参与与转化发生在同一条路径上。"
  >
    {CONTENT_EVENTS.map((work) => (
      <ProjectCard key={work.slug} work={work} />
    ))}
  </ProjectCategory>
</section>
```

The Product Planning section must flow directly into the Contact section.

- [ ] **Step 4: Remove the detail-page campaign navigation link**

Set the detail navigation links to:

```tsx
<div className="nav-links">
  <a href="#works" onClick={onHome}>AI 视频</a>
  <a href="#vibe" onClick={onHome}>Vibe Coding</a>
  <a href="#planning" onClick={onHome}>产品策划</a>
</div>
```

- [ ] **Step 5: Prune project data and renumber retained Vibe Coding records**

Delete the complete `ai-mv-workflow` object from `VIBE_CODING`, delete the complete `CONTENT_EVENTS` export, and update the retained fields:

```ts
// huiyou-notes
index: '01 / 02',

// filmspectrum
index: '02 / 02',

export const ALL_DETAIL_WORKS: Work[] = [
  ...AI_VIDEOS,
  ...VIBE_CODING,
  ...PRODUCT_DOCS,
]
```

- [ ] **Step 6: Run the regression test and lint**

Run: `npm run test:content`

Expected: 2 tests pass, 0 fail.

Run: `npm run lint`

Expected: exit code 0 with no ESLint errors.

- [ ] **Step 7: Build the production site**

Run: `npm run build`

Expected: TypeScript and Vite build successfully; `scripts/copy-public.mjs` reports no missing retained media.

- [ ] **Step 8: Search production output for deleted user-facing content**

```bash
rg -n "网易|NETEASE|One2X|ONE2X|Medeo|MEDEO|ai-mv-workflow|CONTENT & CAMPAIGN|medeo-new-year-growth|qinling-postcard|content-operations" dist
```

Expected: no matches.

- [ ] **Step 9: Commit the content pruning**

```bash
git add src/App.tsx src/DetailPage.tsx src/works.ts
git commit -m "feat: remove selected portfolio records"
```

---

### Task 3: Verify Desktop, Mobile, And Detail Navigation

**Files:**
- Modify only if verification exposes a regression: `src/App.css`
- Create outside the repository: `/tmp/ai-portfolio-desktop.png`, `/tmp/ai-portfolio-mobile.png`, `/tmp/ai-portfolio-detail.png`

**Interfaces:**
- Consumes: The production-ready source from Task 2.
- Produces: Visual evidence that the home and detail views remain usable at desktop and mobile widths.

- [ ] **Step 1: Start the development server**

Run: `npm run dev -- --host 127.0.0.1 --port 5173`

Expected: Vite serves the site at `http://127.0.0.1:5173/`.

- [ ] **Step 2: Capture a full-page desktop screenshot**

```bash
'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1440,1000 --screenshot=/tmp/ai-portfolio-desktop.png \
  http://127.0.0.1:5173/
```

Expected: the page shows two experience rows, six AI Video cards, two Vibe Coding cards, two Product Planning cards, and then Contact, with no empty campaign section.

- [ ] **Step 3: Capture a full-page mobile screenshot**

```bash
'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=390,844 --screenshot=/tmp/ai-portfolio-mobile.png \
  http://127.0.0.1:5173/
```

Expected: no horizontal overflow or overlapping content; the portrait, titles, cards, and contact text fit the viewport.

- [ ] **Step 4: Capture a retained detail page and probe a deleted route**

```bash
'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' \
  --headless=new --disable-gpu --hide-scrollbars \
  --window-size=1440,1000 --screenshot=/tmp/ai-portfolio-detail.png \
  'http://127.0.0.1:5173/#/works/huiyou-notes'
```

Open `http://127.0.0.1:5173/#/works/ai-mv-workflow` and confirm it renders `Project not found.`. On `huiyou-notes`, confirm previous and next navigation labels reference retained projects only.

- [ ] **Step 5: Inspect screenshots and repair only demonstrated regressions**

If a layout defect is visible, make the smallest targeted change in `src/App.css`, rerun `npm run lint && npm run build`, and recapture the affected screenshot. Do not redesign the page.

- [ ] **Step 6: Run final verification**

Run: `npm run test:content && npm run lint && npm run build && git diff --check && git status --short`

Expected: all commands pass; status contains only intentional plan/spec workspace state and no uncommitted implementation files.

- [ ] **Step 7: Commit any verification-driven style fix**

Only if `src/App.css` changed:

```bash
git add src/App.css
git commit -m "fix: preserve portfolio layout after content pruning"
```
