# Featured-project scroll storytelling

## Scoped brief

Self-authored under explicit creative delegation. This is a refinement of the existing Projects section, not a page redesign.

- Audience: visitors evaluating the existing engineering portfolio.
- World: retain Stone + Amber, typography, navigation, hero and page structure.
- Journey: identify a real shipped interface, read its problem, inspect technical decisions, then read the existing outcome and continue into the remaining project grid.
- Focal moment: a genuine public-interface capture remains beside its engineering narrative while the desktop reader scrolls. No scrub video, scroll hijacking, section counters, parallax layers or animation dependency was added.
- Rhythm: recognition through the screenshot, substance through decisions, then a concrete existing capability. The screenshots carry the visual emphasis, rather than new numerical claims.
- Mobile/tablet: normal stacked document flow. Short desktop viewports also use normal flow so a tall sticky figure cannot obstruct reading.
- Reduced motion: no sticky attachment or extra narrative runway; project entrance/tilt transforms are suppressed locally. Meaning, links and filter feedback remain available.
- Assets: anonymous screenshots of the existing public ManhwaKu and MakanKu homepages, cropped to useful content and encoded as WebP. No generated interfaces, authenticated data, private infrastructure captures or finance screenshots were added.

The official Scroll Craft skill was consulted from its upstream repository. Its natural-scroll, real-assets, separately composed mobile and multi-position visual-verification guidance was applied. Its full-site cinematic engine, generation pipeline and page-grammar scaffolding were deliberately not installed: they exceed this section-only refinement and the no-new-dependencies requirement.

## Content and behavior

ManhwaKu and MakanKu are promoted out of the grid, avoiding duplicates. The scoped review refinement now gives each an explicit problem, technical decisions, and a capability outcome based on the existing records. Private showcase records and associated assets are excluded entirely, not hidden with CSS.

All four filters remain functional and now expose `aria-pressed`, wrap on narrow screens and have visible keyboard focus. Expected remaining-grid counts are 7 / 4 / 1 / 2 for All Systems / Full-Stack & AI / Backend & Architecture / Enterprise & System. The two stories appear only for All Systems and Full-Stack & AI.

## Historical verification (before the review fixes)

For current candidate evidence and commands, see [review-fixes.md](review-fixes.md). The results below describe the earlier storytelling release, not the current undeployed candidate.

Completed against the isolated candidate and again against the final public deployment:

- ESLint: passed with zero warnings.
- TypeScript: `node node_modules/typescript/bin/tsc --noEmit --incremental false` passed. The direct Node route avoids local executable permission/resolution issues.
- Production Docker build: passed, including Next.js TypeScript and static generation. Existing non-blocking Browserslist database-age warning remains.
- Impeccable detector on the three changed UI files: `[]`.
- Playwright: passed at 1440×1000, 390×844, 820×1180, 1440×700, desktop reduced motion and desktop dark mode.
- Checks include image readiness, semantic story sections, correct sticky/static mode, a measured desktop sticky position, keyboard-driven category changes and exact result counts, no document horizontal overflow, and no console/page errors.
- Live browser fetches: two screenshot assets and eight Next.js script assets matched local-production SHA-256 hashes.
- Screenshot/contact-sheet inspection covered desktop scroll states, mobile, reduced motion, dark mode and extracted frames from all four browser-recorded comparison videos.

Read-only regression harness:

```sh
python scripts/qa-featured-projects.py https://portofolio.dema.web.id /path/to/output
```

Requires Python Playwright and Chromium. It was run in the existing `playwright-runner:latest` Docker image; no project dependency was added.

## Deployment and evidence

Deployment uses the existing standalone Docker pipeline on port 3001. Builds used an isolated scratch context, never the live `.next`. Runtime environment values were preserved without storing them in the repository. Unrelated running container identities were unchanged. The original stopped container `portofolio-amed-scroll-rollback` and image `portofolio-amed:before-scroll` remain available for rollback. Temporary test containers were removed.

Live URL: https://portofolio.dema.web.id

Evidence directory (outside Git):
`/home/dema/.hermes/cache/scratch/portfolio-scroll-evidence/`

Primary deliverables:

- `before-desktop.png`, `after-desktop.png` (1440×1000)
- `before-mobile.png`, `after-mobile.png` (390×844)
- `before-desktop.mp4`, `after-desktop.mp4` (H.264, 8.44 seconds each)
- `before-mobile.mp4`, `after-mobile.mp4` (H.264, 8.32 seconds each)
- `steady-video-filmstrip.png`
- `live-tests/report.json`, `live-asset-verification.json`, `final-video-manifest.json`

The original screenshots and raw browser recordings were captured from production before any source changes. They remain under the `before-*` names and `before-raw/`. Final comparison videos use the unchanged previous production image for the before side and the live public site for the after side; navigation/loading lead-in is trimmed after image readiness. Viewports, starting anchor, wheel gestures and waits match between sides. The original longer MP4 conversions are retained as `*-initial.mp4`. All recordings are genuine browser video converted with ffmpeg, not screenshots animated into a video.

## Limits

Headless Chromium checks are not physical-phone, Safari or touch-performance validation. No performance improvement claim or new metric was introduced. Existing project-grid entrance fades remain visible in video samples as cards enter the viewport. The independent motion-review subagent was unavailable; visual review was performed inline using captured evidence, with no claim of an independent motion sign-off. No contact form was submitted or authenticated project application accessed.

The implementation worker did not commit or push. The parent review reran lint, TypeScript and all six live browser configurations successfully before publication. Existing untracked `screenshots/` was left untouched; pre-existing commits were preserved.
