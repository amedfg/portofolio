# Scoped portfolio review fixes

This candidate is **not deployed**. It preserves the Stone + Amber palette, Inter, Next.js / Framer Motion, page order, public product screenshots, and vertical scrolling. No dependency was added.

## Changes

- Remove private showcase records from the data (not merely the UI), together with their public images. Remove the infrastructure showcase rather than claim its image is safely sanitized. An exact public-image allowlist guards additions.
- Use real section anchors, accessible disclosure state, Escape and destination focus. The old simultaneous smooth scroll + animated menu collapse reproduced scrollY=0; scroll alone and closing after the completed scroll reached the target. Removing imperative navigation and collapse animation fixes that cancellation path.
- Raise Skills secondary text and form placeholders within the existing Stone palette. Fix automatic grid minimums and shrinking/wrapping of contact handles; do not hide document overflow. Navigation accounts for enlarged anchor offsets.
- Set MotionConfig to user preference, keep entrance content visible from SSR, disable reduced-motion parallax/tilt/hover movement and smooth scrolling, and remove decorative ping/bounce loops. State/color feedback remains.
- Keep form status and error feedback inline and persistent. Name/email/message limits share one definition: 100 / 200 / 3,700. At all three maxima, the complete Telegram envelope is 4,046 UTF-16 code units, below the 4,096 ceiling; ASCII and astral-Unicode boundaries and max+1 rejection are covered with mocked delivery. Preserve failed drafts, offer retry and direct email, reject malformed delivery confirmations, and bound request waits. The server returns only generic delivery errors.
- Label the terminal as an interactive sample, remove fake telemetry/latency, expose pressed buttons, shorten the hero and project narratives, remove repeated tooling tags and unscoped hero metrics, and remove excessive story-beat minimum height.
- Exclude environments, local build output, dependencies, review screenshots and tool metadata from Docker context.

## Repeatable checks

```sh
npm test
npm run lint
node node_modules/typescript/bin/tsc --noEmit --incremental false
# Build only in a clean isolated context, not the running source .next:
npm run build
```

The existing `playwright-runner:latest` image supplies Python Playwright without installing dependencies in this project. Against a running loopback preview:

```sh
docker run --rm --network host \
  -v "$PWD:/repo:ro" -v "$EVIDENCE:/evidence" \
  playwright-runner:latest /repo/scripts/qa-portfolio.py \
  http://127.0.0.1:3115 /evidence/regression all

docker run --rm --network host \
  -v "$PWD:/repo:ro" -v "$EVIDENCE:/evidence" \
  playwright-runner:latest /repo/scripts/qa-featured-projects.py \
  http://127.0.0.1:3115 /evidence/featured
```

The browser suite intercepts every contact submission; unhandled POSTs are aborted, never forwarded. The route tests use a restricted VM and stub delivery, never the network. Reflow coverage is 320/390/768/1440 CSS pixels, light/dark, root text 100%/200%. This is Chromium emulation/text enlargement, **not** physical-phone, Safari, screen-reader, browser-zoom or performance certification.

Local evidence: `/home/dema/.hermes/cache/scratch/portfolio-fixes/`. The parent must independently verify the candidate before release. Motion review is an inline degraded pass, not an independent sign-off.

## Production release — parent only

Verified from README/Dockerfile and read-only Docker inspection: the existing `portofolio-amed` container uses the standalone Node runner, internal/published port 3001, and no host mounts. No Compose release file exists. Do not run `deploy_cf.py`: an application replacement does not require tunnel/DNS changes.

1. Create a clean build context with `git archive <approved-commit>` (not the dirty working tree); build `portofolio-amed:review-<approved-commit>` with the existing Dockerfile. Its runner copies standalone output, static chunks, and `public/` into a fresh image, so deleted images cannot survive from an old layer's filesystem. The worker verified an isolated Next production build; it did not rebuild the production Docker image.
2. Record the current image ID privately. Keep/tag the current image `portofolio-amed:no-monitoring` (baseline ID starts `ac4328363542`) as the immediate rollback candidate. Keep the current container itself: stop it, rename it to a unique pre-review name, and **do not remove it**.
3. Create the new `portofolio-amed` container with `-p 3001:3001 --restart unless-stopped`, the candidate image, and `HOSTNAME=0.0.0.0`. Preserve the original runtime environment through the deployment runner **in memory or an existing protected secret source**. Never print `docker inspect .Config.Env`, put secrets in command arguments, copy `.env` into build/evidence, or replace the old container without retaining its configuration. This document intentionally contains no environment values.
4. Verify the loopback and public homepage, anchor destinations, theme/keyboard paths, public images, HTML/client privacy regression, and HTTP 404 for all removed image paths (listed only in the regression's denylist). Verify no contact submission is made by smoke tests. Check cached public responses after release; purge any stale CDN responses for deleted assets if necessary. Only then claim the live fixes.
5. Roll back if needed: stop/remove **only the new candidate container**, rename the retained pre-review container to `portofolio-amed`, and start it. This restores the old image and environment without reconstruction. Older fallback containers `portofolio-amed-before-link-removal` and `portofolio-amed-scroll-rollback` also existed at inspection, but the immediate pre-review container is the correct first rollback target.

No push, production stop/restart, environment extraction or deployment was performed by this change.
