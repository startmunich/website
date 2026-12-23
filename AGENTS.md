# AGENTS.md

Working notes for coding agents on the START Munich website.

Next.js 15 (App Router) + React 19 + TypeScript 5.9 (strict) + Tailwind 4 + START Munich UI
(shadcn/ui `base-nova` on Base UI, Geist, Lucide), deployed to Vercel. Content is **not** in the
repo — it is fetched at request time from Sanity, the members platform, and Luma. NocoDB survives
only for the waitlist write (see "The waitlist exception" below).

- `README.md` is the human-facing reference (setup, env vars, routes, deployment). Read it before
  touching anything non-trivial.
- `.claude/skills/start-ui/SKILL.md` and `.claude/skills/start-brand/` (both from the
  `startmunich/ui` registry) and `docs/ui.md` (this site's layer on top) are the UI references. Read
  them before touching any UI; see "UI: START Munich UI" below.
- `CLAUDE.md` only imports this file; keep agent instructions here. `.claude/settings.json`
  pre-approves the check commands below.
- `.agents/skills/` holds third-party agent skills (SEO/AEO, web performance, Turnstile), pinned by
  hash in `skills-lock.json` and refreshed weekly by `.github/workflows/update-skills.yml`. Don't
  edit them by hand.
- **This repo is public.** Issues, PRs, commit messages, screenshots and logs are world-readable: no
  secrets, env values, member data or internal details in any of them.

## Commands

Use `pnpm` only. A `preinstall` hook (`scripts/enforce-pnpm.cjs`) fails the install under `npm` or
`yarn`. Node 26 LTS is required (`.nvmrc` pins the exact patch version; CI reads it via
`node-version-file`).

```bash
pnpm install                # deps (add with `pnpm add <pkg>`)
pnpm dev                    # dev server on :3000
pnpm build                  # production build
pnpm start                  # serve the production build
```

| Command                       | Purpose                                       |
| ----------------------------- | --------------------------------------------- |
| `pnpm typecheck`              | `tsc --noEmit`                                |
| `pnpm lint` / `pnpm lint:fix` | ESLint 9 flat config                          |
| `pnpm format:check`           | Prettier check                                |
| `pnpm format:write`           | Prettier write                                |
| `pnpm test`                   | Vitest unit tests (`tests/unit/`)             |
| `pnpm test:e2e`               | Playwright — needs a server on `:3000` first  |
| `pnpm test:e2e:ui`            | Playwright UI mode                            |
| `pnpm test:e2e:fixtures`      | Playwright against fixtures (after a build)   |
| `pnpm package-manager:check`  | Asserts pnpm hygiene (e.g. no `package-lock`) |
| `pnpm audit:responsive`       | Layout audit, 320–2560px, light + dark        |

### Before you open a PR

These are what CI runs (`.github/workflows/quality.yml`, the `quality` check), in fail-fast order,
plus a production build. They must all pass locally before you push:

```bash
pnpm format:check && pnpm typecheck && pnpm lint && pnpm test && pnpm build
```

CI additionally runs `commitlint` on every commit message and `pnpm package-manager:check`, and
`.github/workflows/pr-title.yml` (the `pr-title` check) lints the PR title with the same config,
because the title becomes the squash commit. Commit messages and PR titles must be Conventional
Commits (`feat(startups): ...`, `fix: ...`).

## Project layout

```
app/            Routes (App Router), layouts, API route handlers
components/ui/  START Munich UI components and section primitives, vendored (never edit)
components/blocks/ START Munich UI page blocks (header, footer, heroes, …), vendored (never edit)
components/site/ Site components (chrome, logos, photos, microsite parts, post body…)
components/logo.tsx, components/theme-provider.tsx, lib/fonts.ts, lib/grid.ts, lib/utils.ts  Vendored too
components/flare  WebGPU brand visual on the home page (vgpu)
lib/            Data fetching, types, shared metadata, hooks
sanity/         Sanity client (client.ts) and GROQ queries (queries.ts)
scripts/        Repo scripts (.cjs, use require — not linted for that)
tests/e2e/      Playwright specs
docs/           Setup guides and the UI reference (docs/ui.md)
```

Import the root as `@/...` (`tsconfig` maps `@/*` → `./*`).

## Conventions

### Server vs. client components

Default to Server Components. Add `'use client'` only for interactivity (state, effects, event
handlers) — roughly a third of the codebase is client, and it is fine for that to stay a minority.
Pages split into `page.tsx` (server: `metadata`, route config) and a `*Content.tsx` sibling. Keep
`*Content.tsx` a Server Component when it can be, and move interactivity into small client islands
next to it (e.g. `app/members/BoardsSection.tsx`, `app/home/ChapterList.tsx`) rather than marking
the whole page client. The root layout's `SiteChrome` owns the page's only `<main>`; pages render
sections.

### Data fetching and caching

CMS content comes from Sanity via `next-sanity`. Other upstream calls go through the members
platform or Luma. Conventions to copy from `lib/sanityContent.ts` and `app/api/*/route.ts`:

- GROQ lives in `sanity/queries.ts`, one `defineQuery` per surface. Use **unique query variable
  names** across files — duplicates silently overwrite each other's generated types.
- Always project fields; never `*[_type == "x"]` unprojected. Wrap computed attributes in quotes:
  `"logoUrl": logo{…}`.
- Filter on indexed attributes (`_type`, `isVisible == true`, `slug.current == $slug`). Avoid
  `->field` in filters — that resolves references per candidate document. Use `_ref` instead.
- ISR is one hour everywhere: `export const revalidate = 3600` on the route/segment, and a one-hour
  window on every upstream read.
- Upstream reads go through `lib/upstream.ts`: `withRetry`/`fetchWithRetry` (timeout per attempt,
  one retry with backoff on network errors, 5xx and 429, one `upstream_failure` JSON log line)
  inside `cachedRead` (`unstable_cache`, so a failed refresh keeps serving the last good data).
  Don't add a bare `fetch` with `next: { revalidate }`: Next drops its `signal` on the background
  refresh, so a hanging upstream holds the function open for minutes.
- Data-driven pages (`/startups`, `/members`, `/members/[batch]`, `/about-us`, `/partners`,
  `/events`, `/labs`, `/member-network`, `/member-journey`, `/news/[slug]`) opt out of static
  rendering with `export const dynamic = 'force-dynamic'`.
- **Degrade to empty rather than throwing** so a misconfigured preview build still renders. This is
  deliberate — do not "fix" it by crashing.
- API handlers wrap upstream calls in `try/catch` and map failures to JSON with a sensible status
  (504 on timeout, 500 otherwise).
- Mark server-only data modules with `import 'server-only'` so a token can't leak into the client
  bundle. `sanity/client.ts` and `lib/sanityContent.ts` both do.
- **Schema changes are cross-repo.** Field definitions live in `website-cms`
  (`schemaTypes/documents/`). Adding or renaming a field means changing the schema there, running
  `npm run typegen` in that repo, _and_ updating the projection in `sanity/queries.ts` here.
- **People come from the members platform, never from this repo or Sanity.** `lib/members.ts` builds
  `/members` (boards, batches, names, portraits, public LinkedIn links) and the current board on
  `/about-us` from `GET /api/v1/public/{members,board}`. Don't add hand-written seat lists, batch
  lists or member data; fix it on the platform instead. The only things kept here are the group
  photos (`BATCH_PHOTOS` / `BOARD_PHOTOS` in that file). Don't copy member data into the public
  Sanity dataset either: the platform enforces each member's link-visibility choice and Sanity
  can't.
- `lib/startNetwork.ts` is the single source of truth for the chapter list and the
  chapter/country/member counts rendered on the home and member-journey pages. Edit it there; don't
  duplicate the numbers.

### The waitlist exception

`app/api/waitlist/route.ts` still writes to NocoDB and still needs `NOCODB_API_TOKEN` +
`NOCODB_WAITLIST_TABLE_ID`. Do not "finish the migration" by moving it to Sanity: that table holds
real applicant email addresses and the Sanity `production` dataset is readable without
authentication. `docs/nocodb-migration.md` has the options for retiring it.

### Pages and metadata

Every route exports its own `metadata` object: `title`, `description`, `alternates.canonical`, and
an `openGraph` block that reuses `OG_IMAGES` from `@/lib/metadata`. The root layout owns the shared
defaults and the `%s | START Munich` title template — page-level `title` is the short form only.
Don't add new OG images without a reason; the shared one exists to stop crawlers picking up random
page images.

### Styling

See `docs/ui.md` for the full reference. The short version:

- Tailwind utility classes only. No CSS modules. Inline `style` only for runtime-computed values (a
  CMS colour, a marker position), with a comment.
- Tokens live in `app/globals.css` (Tailwind 4, CSS-first; there is no `tailwind.config.ts`). Use
  the semantic utilities (`bg-background`, `text-muted-foreground`, `border-border`, `text-link`,
  `bg-surface-subtle`…) and the type scale (`text-display-*`, `text-heading-*`, `text-copy-*`,
  `text-label-*`), never hex literals, arbitrary colours or arbitrary text sizes.
- Compose pages from START Munich UI blocks (`components/blocks/`), `Section`/`Container`/
  `SectionHeader` from `components/ui/section`, the `components/ui/` components, and the
  `components/site/` components. Don't hand-style interactive elements.
- One pink (primary) action per view, sentence-case headings at display weight (450), hairline
  grids, no glows, gradients-as-decoration or all-caps labels (see `start-brand`).
- Sub-brand microsites wrap their root in `<ThemeScope theme="summit">` (`/eventpage/rtss`) or
  `<ThemeScope theme="hack">` (START Hack), which also themes their dialogs, menus and tooltips;
  never put `theme-*` classes on popup content. They use the `microsite-header` / `microsite-footer`
  blocks with the START parts from `components/site/microsite.tsx`. `/labs` has no CI palette and
  uses the main tokens. Don't hard-code their colours.
- Fonts: the Geist family, loaded once by `fontVariables` from `@/lib/fonts` on `<html>`
  (`font-sans`, `font-mono` for code and IDs). No other faces.
- Merge conditional classes with `cn()` from `@/lib/utils` (START's type-scale-aware merge) rather
  than string concatenation.
- Polymorphism uses Base UI's `render` prop (`<BreadcrumbLink render={<Link href="…" />}>`), not
  `asChild`. A link that looks like a button is `buttonVariants()` from `@/components/ui/button` on
  the `<Link>`/`<a>`, never `<Button render={<Link />}>`: that gives the link `role="button"`, and
  `pnpm lint` rejects it.
- Text and fills over photography use the site's `scrim` / `scrim-foreground` tokens; third-party
  logos go through `LogoImage` (monochrome, blended into the page); `white`/`black` utilities fail
  lint.

### UI: START Munich UI

UI comes from [START Munich UI](https://github.com/startmunich/ui) (`startmunich/ui`, docs at
https://ui.startmunich.de, pinned to `#v3.2.4`), a private shadcn/ui registry (base-nova on **Base
UI**, START CI tokens, Geist, Lucide, page blocks). **Read `.claude/skills/start-ui/SKILL.md` and
`.claude/skills/start-brand/` before writing or reviewing UI**; `docs/ui.md` covers what this site
adds on top (light/dark, sub-brand microsites, `components/site/`).

- `components/ui/`, `components/blocks/`, `components/logo.tsx`, `components/theme-provider.tsx`,
  `lib/fonts.ts`, `lib/grid.ts`, `lib/utils.ts`, `eslint.ui.mjs`, the START Munich UI tokens in
  `app/globals.css` and both skills are vendored from the registry: never edit them here. Fix things
  in `startmunich/ui`, then update with
  `pnpm dlx shadcn@latest add startmunich/ui/<name> --overwrite` (needs `gh auth login`). Check
  drift with `--diff`. ESLint and Prettier skip the vendored files.
- Missing component? `pnpm dlx shadcn@latest add startmunich/ui/<name>`, never plain
  `shadcn add <name>` (that pulls stock shadcn, not START's).
- Site-specific variants go in a wrapper in `components/site/`, not in `components/ui/` or
  `components/blocks/`. Analytics hooks (`trackClick(...)`, `onClick`) go into a block link's
  `linkProps`; never fork a block or wrap it in a click listener to tag a link.
- Inside `ArticleLayout`, wrap embedded components (fact boxes, grids, cards) in `not-prose`.
- Colours are semantic tokens only (`bg-primary`, `text-muted-foreground`, `bg-chart-1`); no Radix,
  no `asChild`, Lucide icons only. `pnpm lint` enforces this via `eslint.ui.mjs` (`startUi()` in
  `eslint.config.mjs`; the site's own import/class exceptions go in through its options); a genuine
  exception gets an `eslint-disable-next-line` with the reason.
- Light and dark both ship. Dark is the default (`dark` is on `<html>` from the first byte); the
  theme switcher in the footer (and the mobile menu, never the header) lets visitors pick light,
  dark or system, and `next-themes` remembers it. Use semantic tokens so both modes work; text on
  photos or other always-dark surfaces uses `text-scrim-foreground`. Check new UI in both modes. The
  microsites (`ThemeScope` summit/hack, Labs via `dark` on its root) stay dark whatever the visitor
  picked.

### Types

`strict` mode, no `any` (`@typescript-eslint/no-explicit-any` is a warning, but treat it as a
failure). Sanity projections are typed as explicit interfaces with optional fields (see
`StartupProjection` / `PartnerProjection` in `lib/sanityContent.ts`) and normalised in a
`transform*` function — the raw projected shape is never allowed to escape.

### Imports

`simple-import-sort/imports` and `/exports` are **errors**, and lint-staged does not reorder for you
on save. Group order is: side-effect imports, packages, `@/…`, then relative. Run `pnpm lint:fix`
before committing.

## Images

`next/image` with an explicit `sizes` attribute. Vercel's image optimiser is off (quota, #442), so
**add an image to `public/` and it's processed at build**: `pnpm build` runs
`scripts/generate-images.mjs` (or `pnpm images` alone), which writes WebP variants to the gitignored
`public/_img/`, and the custom loader `lib/image-loader.ts` points `next/image` at them. Widths live
in `lib/image-variants.json`; don't add sizes or formats elsewhere. Don't pre-compress `-opt` copies
by hand (the old `compress-images` script is gone). Remote images get
`unoptimized={isRemoteImage(src)}` (from `@/lib/images`) and load from their origin. Never
reintroduce `/_next/image` URLs.

## Environment variables

`.env.example` is the source of truth — annotate new variables there as well as in the README
tables, and mark them required or optional. Two things bite regularly:

- `NEXT_PUBLIC_*` values are inlined at build time. Changing one on Vercel requires a redeploy.
- The Sanity dataset is public, so nothing needs a token. If it is ever made private (e.g. to host
  the waitlist), add a server-only read token and keep it out of `NEXT_PUBLIC_*`.

## Testing

Playwright is the e2e suite (`tests/e2e/`), and `vitest` runs the unit tests in `tests/unit/`
(`pnpm test`) — see `vitest.config.mts`. `tests/e2e/smoke.spec.ts` is deliberately narrow (2xx +
visible main landmark per key route): it catches broken SSR, failed builds and routing breakage, but
will not fail on content changes. Add per-page specs under `tests/e2e/` when a change needs real
assertions. Locally, start `pnpm dev` (or `pnpm build && pnpm start`) yourself first; in CI the
suite runs against a Vercel preview via `PLAYWRIGHT_TEST_BASE_URL`. Data-dependent specs must accept
both branches there, because a preview's data is live and may be empty.

`pnpm test:e2e:fixtures` (after `pnpm build`) starts `scripts/mock-members-platform.mjs` and a
production server on `:3100` pointed at it, so events, boards and batches are fixed. Specs assert
the exact fixture content in blocks guarded by `FIXTURES` from `tests/e2e/support.ts`;
`.github/workflows/e2e-fixtures.yml` runs the events and members specs that way on every PR.

The data-driven pages stream. Load them with `gotoSettled()` (or call `waitForStreaming()`) from
`tests/e2e/support.ts` before you `count()`, `evaluateAll()` or use a strict locator: right after
`load` a section can still be the loading spinner, or match twice while React reveals it. Poll
(`expect.poll`) anything that depends on images or fonts having loaded rather than reading it once.
Check a new or changed spec with `--repeat-each=5` against a production build.

### Responsive check

Any change to a page's layout, type or grids gets a run of `pnpm audit:responsive` against a running
server (`pnpm dev`, or `pnpm build && pnpm start` for real CLS numbers; Chromium from
`pnpm exec playwright install chromium`). `scripts/responsive-audit.cjs` loads every route in dark
and light at 320, 360, 390, 430, 600, 768, 834, 1024, 1180, 1280, 1440, 1680, 1920 and 2560px and
reports horizontal overflow, clipped text, heading orphans and mid-word breaks, wrapping buttons,
header collisions, distorted images, lone grid items, line length, touch targets, covering fixed
elements, CLS and theme-switch shift to `test-results/responsive/findings.json`. Add `--sweep` to
also step 320→2560px in 40px on the key templates, `--routes /events,/news` to narrow it. It exits 1
on an unjustified error; an accepted finding goes into its `JUSTIFIED` list with a reason. New
routes go into its `ROUTES`.

## Git workflow

- Branch off `main` as `<type>/<slug>`, matching existing branches: `feat/…`, `fix/…`, `docs/…`,
  `chore/…`.
- Conventional Commits are enforced locally by the `commit-msg` hook and again in CI. Dependency
  bumps are the only exemption (`chore(deps)`, `fix(deps)`, and the `build`/`ci`/`*-dev` variants).
- Husky's `pre-commit` runs lint-staged (ESLint `--fix` + Prettier) on staged files only — unstaged
  breakage will still fail CI.
- Open PRs against `main` with `.github/pull_request_template.md` filled in: what and why, how it
  was verified, and `Closes #N` for every issue it finishes. The title is a Conventional Commit; it
  becomes the squash commit.
- The `main branch protection` ruleset gates `main`: the required checks are `quality`, `e2e` and
  `Vercel`, the branch must be up to date with `main`, review threads must be resolved, and only
  squash merges are allowed (linear history). No approving review is required
  (`required_approving_review_count` is 0), so don't wait on one. Merge with
  `gh pr merge <n> --squash --auto`; when `main` moves, `gh pr update-branch <n>`; address or answer
  every review comment and resolve its thread.
- `.github/CODEOWNERS` requests a review from the maintainer on every PR; that request does not
  block the merge.
- Native build permissions and CVE pins for transitive deps go in `pnpm-workspace.yaml`
  (`allowBuilds` / `overrides`), **not** `package.json`.

### Issues

- Issue templates live in `.github/ISSUE_TEMPLATE/` (bug, feature request); blank issues are off.
  Security problems go through private vulnerability reporting, never a public issue.
- Label well-scoped work an agent can finish end to end `agent-ready`. Label work only a person can
  do (accounts, dashboards, secrets, content decisions, manual QA) `needs-human`, and say in the
  issue exactly what the person has to do.
- Issue #54 is Renovate's Dependency Dashboard. It stays open by design: the npm-major gate below
  depends on it. Don't close it.

### Workflow approvals (owner policy)

GitHub sometimes holds a workflow run at `action_required` until someone approves it. Agents **may**
approve such runs only on PRs authored by `release-please` or `github-actions[bot]` in `startmunich`
repos:

```bash
gh api -X POST repos/startmunich/<repo>/actions/runs/<id>/approve
```

For a run on any other PR (a fork, an outside contributor, any other bot or person), stop and ask a
human. Never approve it yourself.

### Dependency updates

Renovate (`.github/renovate.json5`) owns npm and `.nvmrc`; Dependabot (`.github/dependabot.yml`)
owns GitHub Actions. Never enable the same ecosystem in both. Renovate auto-merges npm minor/patch,
Node and pnpm updates; npm majors are created only after someone ticks them on the Dependency
Dashboard (#54), and wait for a human to merge. Don't hand-bump a major an agent wasn't asked for.

## Deployment

- Vercel, connected to the GitHub repo: every PR gets a preview deployment, `main` deploys to
  production (www.startmunich.de). There is no `vercel.json`; config is in `next.config.js`.
- `.github/workflows/e2e.yml` runs the Playwright smoke suite against each successful preview
  (Vercel's `deployment_status` event; previews are protected, so it uses
  `VERCEL_AUTOMATION_BYPASS_SECRET`). Production deploys are skipped.
- CMS edits go live through the Sanity webhook to `/api/revalidate` (tag-based, needs
  `SANITY_REVALIDATE_SECRET`), otherwise within the one-hour ISR window. Never write to the Sanity
  dataset from this repo or from an agent session: content is edited in Sanity Studio (`website-cms`
  repo).
- The Node.js version on Vercel comes from `engines.node` in `package.json`, which overrides the
  project setting. Keep it in step with `.nvmrc`.

### Vercel access for agents

- The Vercel project is `start-munich` in the team `start-munichs-projects` (Hobby plan, one
  member). Agents reach it through the `sm-vercel` MCP tools: deployments, build events, runtime
  logs, project settings, env var names and targets, and protected preview URLs.
- The local Vercel CLI login has no access to this team: `vercel env ls`, `vercel logs` and
  `vercel curl` fail with "scope does not exist". Don't try to fix that by adding members; use the
  MCP tools.
- Runtime logs are kept for one hour on Hobby, so read them soon after the request you care about.
- List env vars by name and target only. Never decrypt, print or copy a value.

## Gotchas

- `pnpm-workspace.yaml` is not a workspace config in the usual sense — it's where the dependency
  `overrides` live. Editing `package.json` to pin a transitive dep does nothing.
- There is no `vercel.json`. Redirects, image config, and the permanent `/home` → `/` redirect all
  live in `next.config.js`.
- The `.dark` class on `<html>` matters: without it the START Munich UI tokens fall back to their
  light values and every `dark:` variant in `components/ui/` stops applying.
- Tailwind 4 is configured in CSS (`app/globals.css`) via `@tailwindcss/postcss`; there is no
  `tailwind.config.ts`. Prettier's Tailwind plugin reads the same file (`tailwindStylesheet` in
  `prettier.config.mjs`), so custom tokens sort correctly.
- `react` and `react-dom` must resolve to the exact same version or the build fails at page-data
  collection. Bump them together.
- Prefer adding a new env-gated code path over branching on build environments elsewhere.
