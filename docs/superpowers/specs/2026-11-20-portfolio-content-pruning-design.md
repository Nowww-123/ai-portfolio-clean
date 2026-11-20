# Portfolio Content Pruning Design

## Goal

Create an independent copy of the existing Zhao Yijie AI portfolio while preserving its current visual design, responsive behavior, media, project-detail experience, and build workflow. Remove the specified employment and project content without leaving broken navigation, stale detail routes, or inconsistent numbering.

## Scope

The new site remains a Vite, React, and TypeScript project based on the public source repository. The work is a content-pruning pass rather than a visual redesign.

### Remove

- The NetEase employment entry.
- The One2X / Medeo employment entry.
- The `ai-mv-workflow` Vibe Coding project, including its home-page card and detail route.
- The complete Content & Campaign section, including its navigation link and all three project records:
  - `medeo-new-year-growth`
  - `qinling-postcard`
  - `content-operations`
- Imports, exports, and route data used only by the removed content.

### Preserve

- The hero, portrait effect, capabilities, marquee, contact section, and footer.
- All six AI Video projects and their detail pages.
- The remaining Vibe Coding projects: `huiyou-notes` and `filmspectrum`.
- Both Product Planning projects and their detail pages.
- The Xi'an Film Studio and MCN employment entries.
- Existing typography, color system, animations, media playback, hash routing, responsive behavior, and GitHub Pages base-path handling.

## Content And Navigation Changes

The home-page navigation will contain AI Video, Vibe Coding, Product Planning, and Contact. The Content & Campaign navigation link and section will be removed.

The experience list will contain two entries and be renumbered consecutively:

1. Xi'an Film Studio: `01`
2. MCN: `02`

The remaining Vibe Coding cards will be renumbered within section 02:

1. `huiyou-notes`: `01 / 02`
2. `filmspectrum`: `02 / 02`

Detail-page previous and next controls will derive from the pruned `ALL_DETAIL_WORKS` collection, so removed records cannot appear in navigation. A direct hash for a removed slug will use the existing not-found behavior.

## Implementation Boundaries

- `src/App.tsx`: remove the two employment articles, remove the Content & Campaign navigation and section, remove the `CONTENT_EVENTS` import, and update the remaining employment numbers.
- `src/works.ts`: remove the AI MV workflow record, remove `CONTENT_EVENTS`, update Vibe Coding indexes, and remove the deleted collection from `ALL_DETAIL_WORKS`.
- `src/DetailPage.tsx`: remove the Content & Campaign navigation link.
- Styles remain unchanged unless verification reveals spacing or layout defects caused by the reduced content.
- Public media is retained even when no longer referenced. This avoids an unrelated destructive asset-cleanup pass and keeps the change reversible.

## Verification

1. Install the locked dependencies and run `npm run lint`.
2. Run `npm run build` and confirm the production bundle succeeds.
3. Search source and production output for `网易`, `NetEase`, `One2X`, `ONE2X`, `Medeo`, `ai-mv-workflow`, `CONTENT & CAMPAIGN`, and the three removed event slugs. No user-visible removed content may remain.
4. Start the local Vite server and inspect the home page plus representative detail pages.
5. Capture and inspect desktop and mobile screenshots, checking navigation, numbering, card layout, text wrapping, media loading, and section transitions.
6. Confirm previous and next detail navigation never links to a removed project.

## Delivery

The completed project will live at `ai-portfolio-clean` as an independent local Git repository. The implementation will not modify or deploy the original GitHub Pages site. A local preview URL will be provided after verification.
