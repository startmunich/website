# START Munich Website

The public website for [START Munich](https://www.startmunich.de) — the largest student-run
entrepreneurship community in Munich. A Next.js App Router application serving startup and member
directories, company detail pages, member batch pages, events, partners, application and waitlist
flows, plus a small set of public JSON API routes.

Content is not authored in the repo. It is read at request time from **Sanity** (startups, partners,
network companies, news), the **members platform** (events, board, member batch details), and
**Luma** as the event fallback, with results cached via ISR. The waitlist write path is still on
NocoDB — see [`docs/nocodb-migration.md`](docs/nocodb-migration.md) for why.

## Tech Stack

- **Next.js 15** (App Router, React 19, Server Components, ISR, route handlers)
- **TypeScript 5.9** (strict)
- **Tailwind CSS 4** + **shadcn/ui on Base UI** (`base-nova`); design tokens and components are
  documented in [`docs/design-system.md`](docs/design-system.md)
- **PostHog** for analytics (EU-hosted, proxied through Next.js rewrites)
- **Playwright** for end-to-end smoke tests
- **Sanity** as the CMS/content source (public `production` dataset, read via `next-sanity`)
- **Cloudflare Turnstile** for waitlist captcha
- **pnpm 12** (enforced), **Node 26 LTS** (enforced via `engines` + `.nvmrc`)

## Requirements

- **Node 26 LTS** — `.nvmrc` pins the exact patch; `package.json` declares `engines.node: "26"`.
  Vercel only honors the major version, so `engines` is deliberately major-only.
- **pnpm 12** — pinned via the `packageManager` field. A `preinstall` hook
  (`scripts/enforce-pnpm.cjs`) fails the install if `npm` or `yarn` is used. Run `corepack enable`
  once, then always use `pnpm`.

## Getting Started

```bash
git clone git@github.com:startmunich/website.git
cd website

corepack enable          # once, if corepack isn't already active
pnpm install

cp .env.example .env.local   # then fill in real values
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

[`.env.example`](.env.example) is the source of truth and is annotated with which values are
required (uncommented) versus optional (commented). Summary:

### Sanity (content source)

| Variable                        | Required | Notes                                        |
| ------------------------------- | -------- | -------------------------------------------- |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | no       | Defaults to `j77hk8qc` in `sanity/client.ts` |
| `NEXT_PUBLIC_SANITY_DATASET`    | no       | Defaults to `production`                     |

The dataset is public and read through the CDN, so no token is needed. Both are `NEXT_PUBLIC_*`, so
changing one on Vercel requires a redeploy.

### NocoDB (waitlist submissions only)

| Variable                   | Required | Notes                                    |
| -------------------------- | -------- | ---------------------------------------- |
| `NOCODB_API_TOKEN`         | yes²     | NocoDB account token (`xc-token` header) |
| `NOCODB_BASE_URL`          | no       | Defaults to `https://ndb.startmunich.de` |
| `NOCODB_WAITLIST_TABLE_ID` | yes²     | `/join-start/2026` waitlist submissions  |

² Required for `/api/waitlist` to accept anything. This is the only remaining NocoDB usage. The
table holds applicant email addresses, which is why it was not migrated to Sanity — see
[`docs/nocodb-migration.md`](docs/nocodb-migration.md).

### Brevo (newsletter sign-ups)

| Variable                           | Required | Notes                                                  |
| ---------------------------------- | -------- | ------------------------------------------------------ |
| `BREVO_API_KEY`                    | yes³     | Server-only                                            |
| `BREVO_NEWSLETTER_LIST_ID`         | yes³     | List that confirmed subscribers are added to           |
| `BREVO_NEWSLETTER_DOI_TEMPLATE_ID` | yes³     | Active double opt-in template (the confirmation email) |

³ Required for `/api/newsletter` to accept anything, together with the Turnstile keys below. See
[`docs/newsletter-brevo-setup.md`](docs/newsletter-brevo-setup.md).

### Other services

| Variable                             | Required | Notes                                                                                    |
| ------------------------------------ | -------- | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`     | yes²     | Baked into the client bundle at build time                                               |
| `TURNSTILE_SECRET_KEY`               | yes²     | Server-side Siteverify                                                                   |
| `STARTMUNICH_API_KEY`                | no       | Events, boards and member batches from my.startmunich.de                                 |
| `MEMBERS_PLATFORM_API_URL`           | no       | Override to point at a local members platform; defaults to `https://my.startmunich.de`   |
| `MEMBERS_PLATFORM_REVALIDATE_SECRET` | no       | Bearer secret for `POST /api/revalidate/members`; without it `/members` updates hourly   |
| `LUMA_API_KEY`                       | no       | Event **fallback**; only needed when the members platform API is unset or unreachable    |
| `LUMA_CALENDAR_ID`                   | no       | Restricts the Luma fallback to one calendar; omit to read every calendar the key can see |
| `LUMA_DEBUG`                         | no       | Set to `1` to log per-request Luma summaries                                             |
| `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN`  | no       | Omit to disable analytics entirely                                                       |
| `NEXT_PUBLIC_BASE_URL`               | no       | Absolute URLs for share links; Vercel sets this for prod                                 |

### Where to set them

**Local** — `.env.local` (git-ignored), created from `.env.example`.

**Vercel** — Project → Settings → Environment Variables. Add a value for each key, scoped to
Production and/or Preview. Afterwards, redeploy — `NEXT_PUBLIC_*` variables are inlined at build
time, so a redeploy is required for changes to take effect.

### Finding NocoDB credentials (waitlist only)

- **API token:** NocoDB → Account Settings → Tokens → create or copy one.
- **Table ID:** open the `Waitlist` table; it is the last path segment of
  `https://ndb.startmunich.de/nc/{workspace}/{project}/table/{TABLE_ID}`.

### Content migrations from NocoDB

The NocoDB → Sanity content import runs from the `website-cms` repo, not this one:
`node scripts/migrate-from-nocodb.mjs`. See [`docs/nocodb-migration.md`](docs/nocodb-migration.md).

## Routes

Pages (App Router, `app/`):

| Path                                 | Purpose                                              |
| ------------------------------------ | ---------------------------------------------------- |
| `/`                                  | Home — featured partners, startups, news, network    |
| `/about-us`                          | About the community                                  |
| `/member-journey`                    | The member journey / START network                   |
| `/members`                           | Member overview; `/members/[batch]` for batch detail |
| `/member-network`                    | Global START chapter network                         |
| `/startups`                          | Filterable startup directory                         |
| `/startup-details/[id]`              | Company detail page                                  |
| `/events`                            | Events from the members platform, Luma as fallback   |
| `/partners`                          | Partner showcase                                     |
| `/for-partners`                      | Redirects to `https://deals.startmunich.de`          |
| `/apply`, `/join-start/2026`         | Application + waitlist flows                         |
| `/newsletter`                        | Newsletter sign-up; `?signup=<email>` prefills it    |
| `/labs`                              | Labs programme                                       |
| `/start-goes-bay-area`               | Redirects to `/eventpage/bayarea`                    |
| `/eventpage/rtss`, `/eventpage/rtsh` | Event sub-pages (RTSS, RTSH)                         |
| `/privacy-policy`, `/legal-notice`   | Legal pages                                          |
| `sitemap.xml`, `robots.txt`          | Generated by `app/sitemap.ts` / `app/robots.ts`      |

`/home` permanently redirects to `/` (see `next.config.js`).

API routes (`app/api/`), all read-only and ISR-cached for an hour:

| Route                     | Source                     |
| ------------------------- | -------------------------- |
| `GET /api/startups`       | Sanity — all companies     |
| `GET /api/member-network` | Sanity — network companies |
| `GET /api/partners`       | Sanity — partners          |
| `POST /api/waitlist`      | NocoDB waitlist table      |
| `POST /api/newsletter`    | Brevo double opt-in        |

`GET /api/members` was removed with the NocoDB migration: its backing table no longer existed and it
already returned `[]` in production. `GET /api/board` and `GET /api/members/batch/[id]` were removed
when `/members` moved to server rendering: nothing else consumed them, and `lib/members.ts` now
reads the platform directly. See [Members](#members--people-come-from-the-members-platform).

Two webhook targets (not read-only, secret-protected) flush the ISR cache on demand:
`POST /api/revalidate` for Sanity and `POST /api/revalidate/members` for the members platform.

The old `GET /api/luma/upcoming-events` and `GET /api/luma/past-events` passthroughs were removed —
nothing consumed them, and `/events` reads its data on the server.

## Members — people come from the members platform

`/members`, `/members/[batch]` and the executive and department board on `/about-us` render straight
from my.startmunich.de (`lib/members.ts`), on the server. The platform is the source of truth for
every person on those pages: name, portrait, batch, board seat and role, and which social links they
made public. Nothing about a person lives in this repo or in Sanity, so there is no sync job and
nothing to keep in step.

| What happens on the platform                 | What `/members` does                                       |
| -------------------------------------------- | ---------------------------------------------------------- |
| A member uploads or changes their portrait   | The new portrait shows under their name                    |
| A new batch is onboarded (e.g. Winter 2026)  | A batch card and `/members/ws26` appear with its members   |
| A new board term is entered                  | A new board card appears, marked _Current_, seats in order |
| The board hands over (old term gets an end)  | `/about-us` shows the new board                            |
| A member makes their LinkedIn public/private | The LinkedIn link appears/disappears on their card         |
| A member's membership is cancelled           | They drop off their batch page                             |

Portrait URLs are content-hashed on the platform, so a new upload is a new URL and never stale in a
browser or CDN cache. Reads are ISR-cached for an hour and tagged; the platform can make a change
show up immediately by calling:

```bash
curl -X POST https://www.startmunich.de/api/revalidate/members \
  -H "Authorization: Bearer $MEMBERS_PLATFORM_REVALIDATE_SECRET"
```

**The one manual step:** group photos. They are marketing assets, not platform data, and live in
`public/ourMembers/` mapped by `BATCH_PHOTOS` / `BOARD_PHOTOS` in `lib/members.ts`. A batch or board
without one shows the hero image until it is added.

If the platform is unreachable, `/members` still lists the batches that have a group photo, and the
boards section shows an empty state, rather than failing the page.

## Events — events reach the page automatically

`/events` has four sections, all driven by live data:

| Section              | Source                                                       |
| -------------------- | ------------------------------------------------------------ |
| Upcoming events grid | Events that have not finished yet, soonest first             |
| Annual calendar      | One marker per dated event, placed on its real month and day |
| Past events grid     | Events that are over, most recent first                      |

The flow, so there is one place to look when an event is missing:

1. **Luma → members platform.** The platform runs a Luma sync every few hours that upserts events
   into its database, preserving the admin-curated fields (hidden, cancelled, invite-only,
   highlighted).
2. **Members platform → website.** `lib/events.ts` calls `GET /api/v1/public/events` on
   my.startmunich.de with `STARTMUNICH_API_KEY`. That endpoint only returns publicly visible events,
   so anything invite-only, hidden or cancelled never reaches the public site.
3. **Fallback.** If the platform is unconfigured, unauthorized or erroring, the same module reads
   Luma directly via `lib/luma.ts`. The platform returning `null` (not an empty list) is what
   triggers the fallback, so a platform outage cannot blank out a working page.

**To add an event:** create it on Luma. It appears on `/events` within a few hours. Nothing to
deploy, and no list to edit.

To curate or hide an event, do it on the members platform; the website picks it up on the next
fetch. The annual calendar and the event grids each render an honest "check back soon" state while
there is nothing to show, rather than a hand-maintained programme that silently goes out of date.

### Where event tags come from

The hero's "Hackathons Yearly" figure counts events whose `tags` include `hackathon`, so it depends
on tags being present:

- **Members platform (primary).** `tags` come straight from the `events` table, which the platform's
  Luma sync populates — it imports the Luma tag that names the activity, and migration `0165`
  backfills the events that predate the import. They are real, admin-curated values, so the count
  reflects what is actually tagged in the platform rather than anything guessed here.
- **Luma (fallback).** Luma carries no activity tags, so events from the fallback arrive untagged.
  The website does **not** infer a tag from an event title — a title that happens to contain
  "hackathon" is not evidence that it is one.

Whenever a count comes out zero (untagged feed, failed fetch, empty year), the hero shows a fixed
fallback instead: **2+ Hackathons Yearly** and **15+ Public Events Yearly** (`FALLBACK_STATS` in
`lib/eventCalendar.ts`).

Three things to know when editing this code:

- `lib/events.ts` is the only place that fetches events. `lib/eventCalendar.ts` holds the pure
  marker/legend/statistics helpers and is what the unit tests cover.
- Event covers come straight from `images.lumacdn.com` (`unoptimized`, see "Images" under
  Deployment).
- The annual strip is windowed on the **calendar year**, shared by the marker builder and the fetch
  (`calendarYearWindow`), so the strip and the hero statistics always describe the same period.

## Project Structure

```
app/           Routes, layouts, API route handlers
components/    components/ui: shadcn/ui primitives (Base UI) + typography/layout primitives;
               components/site: site composites (header, footer, hero, cards, CTA, FAQ);
               components/flare + components/aura: the WebGPU visuals (see below)
lib/           Data fetching (startups, partners, startNetwork), types, metadata, hooks
scripts/       Repo scripts: pnpm enforcement/hygiene, image compression
tests/e2e/     Playwright specs
docs/          Setup guides and the design-system reference
.github/       CI workflows, Renovate config, copilot-instructions.md
```

## Development Workflow

| Command                        | Purpose                                      |
| ------------------------------ | -------------------------------------------- |
| `pnpm dev`                     | Dev server                                   |
| `pnpm build` / `pnpm start`    | Production build / serve                     |
| `pnpm lint` / `pnpm lint:fix`  | ESLint 9 (flat config)                       |
| `pnpm typecheck`               | `tsc --noEmit`                               |
| `pnpm format:check` / `:write` | Prettier (cached)                            |
| `pnpm test:e2e`                | Playwright against `localhost:3000`          |
| `pnpm test:e2e:ui`             | Playwright UI mode                           |
| `pnpm package-manager:check`   | Assert pnpm hygiene (no `package-lock.json`) |

A **Husky** `pre-commit` hook runs **lint-staged** (ESLint `--fix` + Prettier on staged files) and
`commit-msg` runs **commitlint** against Conventional Commits. Dependency-bump commits
(`chore(deps)`, `fix(deps)`, …) are exempt from the message check.

### Testing strategy

`tests/e2e/smoke.spec.ts` is intentionally narrow: it asserts a 2xx and a visible main landmark for
each key route. It catches broken SSR, failed builds, and top-level routing breakage — it will not
fail on content changes. More specific assertions belong in per-page specs, and they should use the
`data-testid` hooks the components expose rather than Tailwind class chains, which change whenever
someone touches the styling.

`tests/unit/` runs under Vitest for pure logic — currently `lib/eventCalendar.ts`, where the marker
placement and the year statistics are the kind of arithmetic that fails silently. Anything that
decides _what_ the page shows belongs there rather than in a Playwright spec.

Locally, Playwright expects a server you started yourself (`pnpm dev`). In CI it targets a Vercel
preview URL via `PLAYWRIGHT_TEST_BASE_URL`.

## WebGPU logo flare

`components/flare` is the [vgpu](https://vgpu.dev) `nextjs-flare` example applied to the START
Munich wordmark. It renders the logo through a five-pass WebGPU pipeline (logo → rim → separable
blur → composite) with an animated light source that follows the pointer, and sits in the "About
START" panel above the footer. Colours come from the brand tokens: the flare is `--brand-pink` and
the vignette fades to the page `background` so the panel has no visible edge against the page.

Three things to know before changing it:

- **`.wgsl` needs a build-time loader.** `next.config.js` registers `@vgpu/wgsl` twice — once under
  `turbopack.rules` via vgpu's `wgslTurbopackRule()` helper, once in the `webpack()` hook — because
  `pnpm dev` and `pnpm build` use webpack today but Turbopack is the default going forward. If you
  add a shader and it fails to resolve, that config is the first thing to check.
- **Shaders must stay static imports.** vgpu 0.6 only accepts prepared `ShaderSource` objects
  (`version: 2`), which the loader generates at build time. Never build WGSL as a runtime string and
  pass it to `effect()`: the fix is `prepareShader()` from `@vgpu/wgsl/prepare`, but that ships the
  WGSL parser to the browser, so move the shared code into a `.wgsl` module instead — which is where
  the fullscreen vertex stage lives (`lib/gpu/fullscreen.wgsl`, imported as `vs_main`).
- **Next never validates WGSL.** A malformed shader builds fine and fails in the browser. Gate
  shader edits with `npx vgpu check components/flare/<file>.wgsl --require-validation`.
- **It always degrades.** `navigator.gpu` missing, `requestAdapter()` returning null, or a device
  loss all fall back to the server-rendered wordmark in `components/flare/index.tsx`. `renderer.ts`
  also pauses the frame loop off screen and redraws a static frame only when the scene changes for
  `prefers-reduced-motion`. `tests/e2e/flare.spec.ts` pins the fallback contract; it cannot assert
  that the flare paints, because most CI runners have no GPU adapter.
- **The fallback is not the bare mark — it is the pre-flare photo.** The panel stacks three layers
  (`mark` → `photo` → `canvas`) and shows one at a time. Browsers that cannot run WebGPU end up on
  `public/home/good-opt.png`, the event photo that sat in this panel before `729c567` replaced it,
  so those visitors see the panel as it used to look rather than a plain logo. The mark is still the
  _first paint_ for everyone, because whether a browser has WebGPU is only knowable in the browser;
  making the photo the server-rendered default would flash it past every visitor who does have a
  GPU. `index.tsx` screens `navigator.gpu` before the dynamic `import('./renderer')` so a browser
  without it skips the ~50 kB GPU bundle instead of downloading it only to be told what it already
  knows. Keep `aria-hidden` in sync with opacity on all three layers — opacity alone leaves a hidden
  image in the accessibility tree, which would announce the logo and the photo together.
- **`index.tsx` must not import from `pipeline.ts`.** That module pulls in `vgpu` and all four
  `.wgsl` chunks; the mark constants the component actually needs live in `logo-variants.ts` so the
  lazy `import('./renderer')` keeps the GPU bundle (~50 kB gzipped) out of the homepage's initial
  chunks. Re-exporting them from `pipeline.ts` would silently undo the split.
- **Don't put `touch-action: none` on the canvas.** It covers the whole panel, which is a full-width
  square on phones, so it would make a finger drag over that area stop scrolling the page. The
  renderer ignores touch pointers anyway.

`@vgpu/wgsl` and `@webgpu/types` are **dev**Dependencies — the loader is a build-time concern, and
pnpm's isolated `node_modules` would not otherwise expose the loader to `next.config.js`.
`@vgpu/adapter-node` and `webgpu` are in `allowBuilds: false` in `pnpm-workspace.yaml` because the
site only ever runs the browser adapter; the native Dawn prebuilids are not needed.

## WebGPU hero aura

`components/aura` is the second vgpu surface. Where the flare is a logo _spotlight_, the aura is a
slow ambient light field over every page's hero, rendered from a single fullscreen fragment pass. It
is mounted by `components/site/page-hero.tsx`, so one insertion point lights up all nine pages that
use the shared hero (`/about-us`, `/events`, `/startups`, `/members`, `/partners`,
`/member-journey`, `/member-network`, `/start-goes-bay-area`, `/join-start/2026`). Pass
`aura={false}` to `PageHero` to opt a specific hero out.

It is intentionally the opposite of the flare in its performance posture, because it runs on far
more pages and carries no detail worth resolving:

- **It rasterizes well below the canvas size.** `fieldDimensions()` caps the field's long edge at
  720 px regardless of device pixel ratio, and the compositor interpolates it up to fill the hero —
  a 1440x560 hero rasters at 720x315, roughly 4x fewer fragments than a full-res pass. It is not
  derived from the DPR: the aura carries no detail a retina panel could resolve, and the long-edge
  cap holds the cost flat on ultrawide viewports too. `tests/e2e/aura.spec.ts` asserts the ratio so
  a future "just use the DPR" change cannot slip in unnoticed.
- **The network is antialiased analytically, not by supersampling.** A thin bright line is the worst
  thing to hand to bilinear interpolation — it comes back stair-stepped, which reads as a rendering
  bug rather than as texture. `fwidth` reports how fast the cell gap changes per raster texel, and
  widening the smoothstep by it keeps every filament edge at least one texel wide however small the
  raster is. This is why the raster could be raised without the lines getting heavier.
- **The pass is pre-scaled for a premultiplied surface**, so the compositor's blend needs no divide,
  and there are no intermediate render targets.
- **The light field is authored at low frequency on purpose.** Upscaled ~2x, anything finer than the
  broad shapes would be paid for and then thrown away by the interpolator. The cellular network is
  the one exception, and is what the raster size and the antialiasing above exist to serve.
- **It is invisible in the critical path.** `index.tsx` imports nothing but React and `cn`; the
  renderer, the pipeline, `vgpu` and the `.wgsl` chunk all arrive from a dynamic
  `import('./renderer')` in an effect. Same rule as the flare: **`index.tsx` must not import from
  `pipeline.ts`.**

### The motif, and the light

The layer is not a gradient. It is a drifting cellular web with lit nodes: a Worley field
thresholded on the gap between its two nearest feature points, so the cell _boundaries_ become thin
filaments, sampled through the same domain-warped coordinate as the light so the cells stretch along
the flow instead of tiling as flat polygons. It is the site's own subject — a network of chapters
and members — and the reason the layer exists at all, since a CSS radial-gradient cannot express it.

`NETWORK_STRENGTH` is the dial, and it is deliberately low. The web is texture, not subject: it
should be the thing you notice on the second look rather than the first, and it sits behind an `h1`
that has to stay readable. `NETWORK_WIDTH` is likewise wider than a hairline on purpose — a
soft-edged line reads as light rather than as ink, and has more texels to land on. Raising either is
the fastest way to make the web shout.

A soft light follows the pointer and lifts both the glow and the network where it passes, so moving
the cursor reveals the web rather than just brightening a tint. Two details make it behave:

- **The light reads from `window`, not the canvas.** The aura is `pointer-events: none` so it cannot
  swallow a click on the hero copy — and an element that ignores pointers never receives
  `pointermove` either. Listening on the window keeps both properties. The listeners are removed on
  teardown, because a window-level listener outlives a client-side navigation.
- **With no pointer it orbits** on a slow path, at reduced strength, so touch devices and a cursor
  parked outside the hero still get a moving light rather than a frozen frame.

### The hero's bottom fade

`Hero`'s gradient from the photograph to the page background is `h-2/5` with a `via` stop. At the
original `h-1/6` with two stops the ramp was steep enough that the photo visibly _stopped_ rather
than dissolved. `field.wgsl` fades its own layer over the same span, so picture, field and page
background all reach solid together — change one and the other has to follow.

Behaviour worth preserving:

- **The fallback is server-rendered DOM, not a canvas snapshot.** `FALLBACK_CLASSES` is a Tailwind
  `radial-gradient` built from the same brand tokens and the same arrangement as the shader, so a
  browser without WebGPU gets the same design intent in the initial HTML, with no layout shift. The
  canvas stays `opacity-0` until the renderer reports `ready`, then the two crossfade. The fallback
  cannot reproduce the network, and is not trying to.
- **It is `pointer-events-none` unconditionally.** The hero's `children` render _inside_ the same
  box on desktop, so a decorative layer that swallowed clicks would break the stat cards and any
  links passed to `Hero` — with nothing visibly wrong.
- **`prefers-reduced-motion` draws exactly one frame**, with the light parked on its orbit at zero
  strength. The uniforms are then constant, so re-running the pass every tick would burn GPU forever
  to produce an identical image. Elapsed time accumulates by clamped per-frame delta rather than
  from the wall clock, so the drift stays continuous across a backgrounded tab instead of jumping.
- **It is suppressed over the headline.** The shader derives a "calm" ellipse from the canvas aspect
  — offset left when the copy sits beside the stat cards, centred and wider when the hero stacks —
  and fades the field to nothing inside it. Several heroes render the `<h1>` with `outline-text`,
  whose fill is transparent, so a uniform glow behind it would wreck legibility. The ellipse is
  deliberately looser than a pure legibility mask, because the network is the thing being protected
  and clipping it to nothing would cost the layer its motif.
- **The shader's UV origin is top-left**, so `uv.y` grows _downward_. A fade toward the bottom is
  `1.0 - smoothstep(...)`, not `smoothstep(...)`. Getting this backwards is invisible while the
  navigation bar is opaque, and immediately obvious the moment the fade is meant to be visible.

### Shared GPU code

`lib/gpu/runtime.ts` holds what the two features genuinely share: the blue-noise texture upload
(128x128 R8, row-repacked to the 256-byte `writeTexture` stride) and the `runCleanups` /
`bestEffort` teardown discipline. The 128x128 blue-noise asset moved there from `components/flare/`.

The fullscreen vertex stage is shared as a WGSL module instead — `lib/gpu/fullscreen.wgsl` exports
`vs_main`, and every fragment shader imports it. It used to be a string prepended at runtime, but
vgpu 0.6 only accepts prepared `ShaderSource` objects, so concatenating would force a runtime
`prepareShader()` call and ship the WGSL parser to the browser. A static `.wgsl` import is prepared
by the loader at build time and costs nothing at runtime.

Keep that module free of _value_ imports from `vgpu` — it has one type-only import, which TypeScript
erases. A runtime import there would defeat the lazy-chunk split for both features. It also must not
import from `components/flare` or `components/aura`; the dependency runs one way.

`next.config.js` registers the `.wgsl` loader for both bundlers, which covers `components/aura`
automatically — no change is needed there for a new shader. **Next still never validates WGSL**, so
gate shader edits with:

```bash
npx vgpu check components/aura/field.wgsl --require-validation
```

## CI/CD

- **`.github/workflows/quality.yml`** — runs on every PR to `main` and on pushes to `main`:
  commitlint → package-manager hygiene → Prettier → TypeScript → ESLint.
- **`.github/workflows/e2e.yml`** — triggered by Vercel's `deployment_status` event, runs the
  Playwright smoke suite against the real preview build. Requires `VERCEL_AUTOMATION_BYPASS_SECRET`
  because Vercel preview deployments are protected by default. Production deployments are skipped
  deliberately.
- **Renovate** (`renovate.json5`, Mend-hosted app) — checks daily before 06:00 Europe/Berlin. npm
  minor/patch and GitHub Actions updates are grouped and auto-merged once CI is green; npm majors
  require Dependency Dashboard approval. Vulnerability alerts (GHSA + OSV) ship immediately
  regardless of the schedule or release-age window. A separate workflow
  (`renovate-auto-approve.yml`) auto-approves Renovate PRs to satisfy the one-review branch
  protection rule.

### Dependency overrides

`pnpm-workspace.yaml` (not `package.json`) holds `allowBuilds` for native deps (`sharp`,
`protobufjs`, `unrs-resolver`, `core-js`) and `overrides` that pin transitive dependencies to
patched versions. Add CVE pins there.

## Bay Area Trip

`/eventpage/bayarea` serves the standalone Bay Area Trip microsite. The Events menu links to this
internal route in both desktop and mobile navigation. Its HTML, styles, globe scripts and photos
live in `public/eventpage/bayarea/`; the route handler prerenders the HTML at build time so it does
not inherit the main website's header or styles. Asset URLs use `/eventpage/bayarea/` explicitly,
including the globe's world-data fetch, so the page works at its nested URL without an external
hosting dependency.

## Deployment

Vercel, connected to the GitHub repo. There is no `vercel.json` — routing, the permanent `/home`
redirect and the image configuration all live in `next.config.js`.

### Images

Nothing uses Vercel's image optimiser: the Hobby quota (5K transformations a month) ran out (#442).
Instead:

- **Add an image to `public/` and it's processed at build.** `pnpm build` first runs
  `scripts/generate-images.mjs` (also `pnpm images`), which writes WebP variants of every JPEG, PNG,
  WebP and AVIF in `public/` to `public/_img/` (gitignored) at 384, 640, 1080, 1920 and 2560px wide,
  never upscaling. Encodes are cached by content hash in `.next/cache/images`, which Vercel keeps
  between builds, so only new or changed images are encoded.
- `lib/image-loader.ts` is the `next/image` loader (`images.loaderFile`). It maps a local `src` and
  width to the nearest variant (`/home/photo.jpg` → `/_img/home/photo.jpg.1080.webp`), returns SVGs
  and GIFs unchanged and sizes Sanity CDN images with Sanity's own `?w=&auto=format`. Under
  `pnpm dev` it serves the original file, so no generation is needed.
- Remote images (Sanity, Luma, members platform) are rendered `unoptimized` via `isRemoteImage()`
  and load from their origin. The loader doesn't check hosts, so a new host needs no config.
- `/_next/image` is switched off (`localPatterns: []`, `remotePatterns: []`). The widths live in
  `lib/image-variants.json`, shared by the loader, the generator and `next.config.js`.

Analytics requests are rewritten to the EU PostHog endpoints from the browser, so no
`api.east-*.posthog.com` calls leave the EU.

## Analytics

PostHog is initialised in [`instrumentation-client.ts`](instrumentation-client.ts), which also
registers one document-level click listener. Elements are tagged declaratively with `trackClick()`
from [`lib/analytics.ts`](lib/analytics.ts), so Server Components can be instrumented without
becoming client components:

```tsx
<a href={ticketUrl} {...trackClick('ticket_cta_clicked', { page: 'rtss', location: 'hero' })}>
```

Every click event carries `label` (aria-label or visible text) and `href`, plus the properties
passed to `trackClick()`. PostHog adds `$pathname` itself. Untagged links to another host are
captured as `outbound_link_clicked` automatically, so new external links are covered without code.

| Event                         | Where                                                          | Extra properties          |
| ----------------------------- | -------------------------------------------------------------- | ------------------------- |
| `ticket_cta_clicked`          | RTSS "Tickets" button and the FAQ ticket link                  | `page`, `location`        |
| `startup_application_clicked` | RTSS "Start-Ups" button and the FAQ application link           | `page`, `location`        |
| `section_nav_clicked`         | RTSS header and footer in-page navigation                      | `page`, `location`        |
| `speaker_link_clicked`        | RTSS speaker LinkedIn link (in the bio dialog)                 | `page`, `speaker`         |
| `partner_link_clicked`        | RTSS partner cards                                             | `page`, `partner`         |
| `directions_clicked`          | RTSS venue link in the footer                                  | `page`                    |
| `apply_cta_clicked`           | Home hero "Apply Now", Labs "Apply Now" (header, hero, finale) | `location`, `page` (Labs) |
| `cta_clicked`                 | Buttons in the closing `CtaBanner` on any page                 | `location: cta_banner`    |
| `event_card_clicked`          | An event card on `/events` (opens the Luma page)               | `event_title`             |
| `event_registration_clicked`  | The register button on an event card (`/join-start/2026`)      | `event_title`             |
| `outbound_link_clicked`       | Any other link to another host                                 | `host`                    |

RTSS `location` values are `header`, `schedule`, `finale` and `faq`. "How many visitors look at
tickets" is a trend of `ticket_cta_clicked` (break down by `location`) against `$pageview` on
`/eventpage/rtss`. The events listed in `posthog-setup-report.md` (`nav_apply_clicked`,
`application_started`, `startup_card_clicked`, …) are still captured by their `onClick` handlers;
when one of those links leaves the site (e.g. `startup_website_clicked`) it also emits
`outbound_link_clicked`.

## Design System

Colours, radii, typography, spacing and motion are tokens in [`app/globals.css`](app/globals.css)
(Tailwind 4, CSS-first; there is no `tailwind.config.ts`). Pages are composed from the shadcn/ui
primitives in `components/ui/` (Base UI, `base-nova` style) and the site composites in
`components/site/`. The full reference, including the sub-brand themes for Labs, START Hack and Road
to START Summit, is [`docs/design-system.md`](docs/design-system.md).

| Token                    | Value     | Utility examples                          |
| ------------------------ | --------- | ----------------------------------------- |
| `--primary` (brand pink) | `#d0006f` | `bg-primary`, `text-primary`, `ring-ring` |
| `--background` (navy)    | `#00002c` | `bg-background`                           |
| `--secondary` (blue)     | `#011152` | `bg-secondary`                            |
| `--card`                 | 5% white  | `bg-card`                                 |
| `--muted-foreground`     | 68% white | `text-muted-foreground`                   |
| `--radius`               | `0.75rem` | `rounded-lg` … `rounded-3xl`              |

To change the brand, edit the palette at the top of `app/globals.css`; every component follows.

## Data Sources

- **Sanity** (`j77hk8qc` / `production`) — startups, partners, network companies, news. Read through
  the public CDN via `next-sanity`; no token. Queries are in `sanity/queries.ts`, and the read-side
  normalisation (which preserves the shapes the components already expect) is in
  `lib/sanityContent.ts`.
- **NocoDB** — waitlist submissions only. Kept deliberately: it holds applicant emails and the
  Sanity dataset is world-readable. See [`docs/nocodb-migration.md`](docs/nocodb-migration.md).
- **my.startmunich.de** — the members platform API, authenticated with `STARTMUNICH_API_KEY`: events
  (`/api/v1/public/events`), boards and member batches (`lib/members.ts`).
- **Luma** — the event **fallback**, used only when the members platform API is unconfigured or
  unreachable, so `/events` keeps working without it. The platform syncs Luma every few hours, so
  creating an event on Luma makes it appear here without any deploy. See
  [Events](#events--events-reach-the-page-automatically) below.
- **`lib/events.ts`** — the single place event data is fetched and normalized to one `StartEvent`
  shape, whichever source answered. `lib/eventCalendar.ts` holds the pure helpers that place events
  on the annual strip and compute the hero statistics.
- **`lib/startApi.ts`** — the one client for my.startmunich.de (base URL, bearer key, timeout, ISR),
  shared by events, board and members, so `MEMBERS_PLATFORM_API_URL` genuinely redirects all three.
- **`lib/startNetwork.ts`** — the START chapter list, and the single source of truth for the
  chapter/country/member counts shown on the home page and member journey page. Add or remove a
  chapter there and both pages stay in sync.

## Further Documentation

- [`docs/newsletter-brevo-setup.md`](docs/newsletter-brevo-setup.md) — Brevo list, confirmation
  email and invite links for `/newsletter`.
- [`docs/waitlist-nocodb-setup.md`](docs/waitlist-nocodb-setup.md) — NocoDB waitlist table and
  Cloudflare Turnstile setup, including verification steps.
- [`.github/copilot-instructions.md`](.github/copilot-instructions.md) — agent-facing project notes.
- `posthog-setup-report.md` — PostHog integration notes.
