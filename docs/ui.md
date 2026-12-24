# UI

The START Munich site is built on [START Munich UI](https://github.com/startmunich/ui) (private,
docs at https://ui.startmunich.de, pinned to `v3.2.6`): a shadcn/ui registry with the START CI
colours, the Geist type family, the `base-nova` components on Base UI, page sections and 23 page
blocks. This page is the website's reference on top of it. The brand rules (voice, one pink action
per view, type, motion, photography, the review checklist) are in `.claude/skills/start-brand/`; the
component rules are in `.claude/skills/start-ui/SKILL.md`. Both are installed from the registry.
Read them before touching UI.

If you are about to write a hex value, an arbitrary text size, a `font-black`, an uppercase tracked
label, an inline `style` or a hand-styled `<button>`, there is a token or component for it, and
`pnpm lint` (`eslint.ui.mjs`) will tell you so.

## Tokens

All tokens live in [`app/globals.css`](../app/globals.css):

1. **START Munich UI v3 tokens**: the registry `tokens.css` (colour, radius `0.5rem`, type scale,
   layout, materials, motion, `.theme-summit`, `.theme-hack`). Vendored: change them in
   `startmunich/ui`, then reinstall `startmunich/ui/base`.
2. **Website layer** (end of the file): `--scrim` / `--scrim-foreground` for text over photography,
   `text-linkedin` / `text-instagram` for the two social marks, and the sub-brand body colours.
   `.theme-classic` belongs to `/newsletter` alone (see below). Nothing else: no block overrides.

### Type

Use the scale, never raw sizes:

| Utility                         | Use                                                       |
| ------------------------------- | --------------------------------------------------------- |
| `text-display-72` … `-20` (450) | Marketing headings: heroes, section titles, stats, quotes |
| `text-heading-*` (600)          | Card and sub-section titles, product-style headings       |
| `text-copy-*`                   | Running text (`copy-18` for leads and articles)           |
| `text-label-*`                  | Navigation, metadata, captions, eyebrow labels            |
| `*-mono`                        | Code and IDs only                                         |

Headings are sentence case. No all-caps, no outline or gradient text, no black weights.

### Layout

`page-container` (1400px + margins), `section-y` (section rhythm), `grid-page` (12-column grid),
`grid-ruled` (hairline-divided grid), `h-header`, and `Container` / `Section` / `SectionHeader` from
`components/ui/section.tsx`. Pages are a stack of sections and blocks; nothing else sets outer
padding.

### Responsive

Every page has to hold from 320 to 2560px; `pnpm audit:responsive` checks it (see AGENTS.md).

- Headings balance and copy pretty-wraps from the base styles; keep proper names together with a
  non-breaking space (`'Y\u00a0Combinator'`) rather than `<br>`.
- Grids never end on one lone item. Peer cards and photos: the registry's `last-row-span-2` / `-3` /
  `-4` utilities behind the breakpoints where the grid has that many columns
  (`md:max-lg:last-row-span-2 lg:last-row-span-3`); a `Bento` takes `fillLastRow` (with
  `mediaAspect` so the widened card keeps the row's height). Ruled logo walls with a data-driven
  count: `spanRest(index, count, { base: 2, sm: 3, lg: 6 })` from `@/lib/grid` (the registry `grid`
  item) on each item. People grids are the exception: portraits keep their size.
- Text that runs across a full grid keeps a measure (`max-w-[65ch]`).
- Block reflow (split section headers, stats rows, large stats, the hero lead, the footer links) is
  the registry's job. When a block doesn't reflow cleanly, fix it in `startmunich/ui` rather than
  adding a CSS override to `app/globals.css`.

### Colour

Semantic tokens only (`bg-background`, `text-muted-foreground`, `border-border`, `text-link`,
`bg-surface-subtle`, `border-border-strong`, `success` / `warning` / `info`, `chart-1…5`). Pink
(`primary`) is for the one primary action per view and small affordances, never for decoration. Text
over photography uses `text-scrim-foreground` on a `bg-scrim/…` wash.

### Radius and elevation

`--radius: 0.5rem`: 6px controls, 12px cards and media (`rounded-xl`), pills for marketing CTAs
(`rounded-full`). Elevation is hairlines (`border`, `shadow-border`) and the `material-*` utilities;
no glows.

## Light and dark

Dark is the default: `app/layout.tsx` puts `dark` on `<html>` and the registry `ThemeProvider` uses
`defaultTheme="dark"`. The theme switcher sits in the **footer** (and in the mobile menu), never in
the header. Check new UI in both modes. Third-party raster logos use `LogoImage`, which renders them
monochrome and blends away white plates in both modes (`mono="white"` for white-on-transparent
marks).

## Sub-brand microsites

| Scope                         | Used by                                             |
| ----------------------------- | --------------------------------------------------- |
| `<ThemeScope theme="summit">` | Road to START Summit (`/eventpage/rtss`), posts     |
| `<ThemeScope theme="hack">`   | START Hack (`app/eventpage/_rtsh`, unrouted), posts |

`ThemeScope` (from `components/ui/theme-scope`) puts the subtree in the sub-brand and also themes
the dialogs, menus and tooltips it opens, so popup content never takes a `theme-*` class. A themed
post inside the main site uses `portals={false}`, so the site header's menus keep START colours.
Microsites use the `microsite-header` and `microsite-footer` blocks; `components/site/microsite.tsx`
supplies the START logo, the startmunich.de and legal column, the copyright row and the section-nav
tracking. `/labs` uses the main tokens pinned to dark. Same grid, type scale and patterns as the
main site; only the palette changes. Microsites stay dark whatever the visitor picked.

## Classic look: `/newsletter`

`/newsletter` deliberately keeps the look the site had before START Munich UI (navy, Avenir Next,
outlined capitals). It is the one exception to the rules above: `.theme-classic` and `text-outline`
in the website layer of `globals.css`, plus its own fonts, header and footer in `app/newsletter/`.
Don't use any of these elsewhere.

## Components

### Vendored from the registry (never edit)

- `components/ui/`: base-nova components, `section.tsx`, `theme-switcher.tsx`, `stat.tsx`,
  `back-link.tsx` (`BackLink` on detail pages), `person-avatar.tsx` (`PersonAvatar`, `initials`), …
- `components/blocks/`: the 22 page blocks used here (`site-header`, `site-footer`, `announcement`,
  `hero-split`, `hero-centered`, `logo-wall`, `feature-grid`, `bento`, `stats-row`, `quote`,
  `testimonial-grid`, `split-showcase`, `cta-band`, `event-list`, `people-grid`, `plan-comparison`,
  `news-list`, `article-layout`, `faq`, `microsite-header`, `microsite-footer`, `framed-video`).
- Every block link and action takes `external` (new tab, ↗) and `linkProps`: analytics tags go there
  (`linkProps: trackClick('ticket_cta_clicked', { page, location })`), never into a fork of the
  block. Inside `ArticleLayout`, wrap embedded components in `not-prose`.
- `components/logo.tsx`, `components/theme-provider.tsx`, `lib/fonts.ts`, `lib/grid.ts`,
  `lib/utils.ts`, `eslint.ui.mjs`, `.claude/skills/start-ui`, `.claude/skills/start-brand`.

```bash
pnpm dlx shadcn@latest add startmunich/ui/<name>              # add one
pnpm dlx shadcn@latest add startmunich/ui/<name> --diff       # what changed upstream
pnpm dlx shadcn@latest add startmunich/ui/<name> --overwrite  # update
```

Never plain `shadcn add <name>`: that pulls stock shadcn. ESLint and Prettier skip the vendored
files.

### Site components: `components/site/`

| Component             | Used for                                                           |
| --------------------- | ------------------------------------------------------------------ |
| `SiteChrome`          | Skip link, `site-header` / `site-footer` blocks from `lib/site.ts` |
| `LogoImage`           | Third-party logos, monochrome, with a name fallback                |
| `Photo`               | Framed `next/image` fill box for photography                       |
| `newsBentoItems`      | News items as `bento` cards (internal posts, external links ↗)     |
| `toEventListItem`     | A `StartEvent` as an `event-list` item (`variant="compact"`)       |
| `microsite.tsx`       | START parts of the microsite header/footer blocks                  |
| `TextLink`            | Inline "Explore →" style links                                     |
| `MarkField`           | Sparse START emblem field behind centred heroes                    |
| `SocialLinks`         | LinkedIn and Instagram pills                                       |
| `PostBody`            | Portable Text renderer for `/news/[slug]`                          |
| `EmbedHeightReporter` | Reports page height to an embedding iframe                         |

Page-specific components live next to their route in `app/<route>/` (PascalCase files). Pages are
Server Components; interactivity goes in small client islands.

## Rules

- **One pink action per view.** The header's actions are quiet; each page's hero or closing band
  carries the pink.
- **No hex values, arbitrary colours or arbitrary text sizes in markup.**
- **No inline `style`** except for runtime values (a marker position, a mark's place in a field),
  with a comment.
- **No hand-styled interactive elements.** A link that looks like a button is `buttonVariants()` on
  the `<Link>` / `<a>`, never `<Button render={<Link />}>`.
- **One `<main>` per page**, owned by `SiteChrome`.
- **Navigation and site links** (`siteLinks`, `mainNav`, `headerActions`, `footerColumns`,
  `standaloneRoutes`) live in [`lib/site.ts`](../lib/site.ts).
- **Motion** only per `start-brand/references/motion.md`: short, ease-swift, reduced-motion safe.
- Run `pnpm format:write`: Prettier sorts classes using the theme in `globals.css`.
