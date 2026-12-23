# Patterns: build pages from blocks

Every START page is a stack of registry blocks and `Section`s on one grid. Install a block with
`pnpm dlx shadcn@latest add startmunich/ui/<name>`; it lands in `components/blocks/` (vendored:
don't edit it, pass content in through props). Live previews in light and dark, desktop and 390px:
https://ui.startmunich.de/brand#blocks.

## Page recipes

| Page                 | Stack                                                                                                                                          |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                 | site-header · announcement? · hero-split (+ logo-wall row) · stats-row · split-showcase ×2–3 · bento (latest) · quote · cta-band · site-footer |
| Programme / about    | site-header · hero-split · feature-grid · split-showcase · testimonial-grid · faq · cta-band · site-footer                                     |
| Index (events, news) | site-header · hero-centered · event-list / news-list · cta-band? · site-footer                                                                 |
| People (team, board) | site-header · hero-centered · people-grid (one per group, under SectionHeader) · site-footer                                                   |
| Partners             | site-header · hero-split · logo-wall grid · plan-comparison · testimonial-grid · faq · cta-band · site-footer                                  |
| Article              | site-header · article-layout · site-footer                                                                                                     |
| App sign-in / 404    | auth-shell › AuthMessage (or a sign-in form beside a photo, on `GridGuides`)                                                                   |
| Event microsite      | ThemeScope(theme) › microsite-header · hero-split or framed-video hero · feature-grid · event-list · faq · microsite-footer                    |
| Product app screen   | sidebar · page title `text-heading-24` + actions (`contrast`) · StatGroup · table/chart in `material-base`                                     |

Rules for every recipe: one `hero-*` per page, one `cta-band` at most (at the end), one `stats-row`
at most, alternate `split-showcase` with `reverse`, one pink action per viewport. Sections stack
with `Section divider` or plain space, never coloured bands.

## Blocks

| Block              | Use when                                                    | Not when (use instead)                                   |
| ------------------ | ----------------------------------------------------------- | -------------------------------------------------------- |
| `site-header`      | Once per marketing page, first in the layout                | App chrome: `sidebar`                                    |
| `site-footer`      | Once per marketing page; home of the theme switcher         | Apps with a sidebar layout                               |
| `announcement`     | One current thing: an open application window, a new report | Several messages, coloured strips, tickers               |
| `hero-split`       | Most pages: headline left (cols 1–7), lead + actions right  | A short headline with nothing beside it: `hero-centered` |
| `hero-centered`    | Index pages and short statements                            | Headline with paragraph and actions: `hero-split`        |
| `logo-wall`        | Partners or alumni startups under a hero, or the full wall  | Anything that needs reading: `people-grid` or a list     |
| `feature-grid`     | 3–8 equal text items in a ruled grid                        | Items with images: `bento`. Numbers: `stats-row`         |
| `bento`            | 2–6 visual items: latest news, upcoming flagships           | Text-only peers: `feature-grid`. Long lists: `news-list` |
| `stats-row`        | Once per page, for real sourced numbers                     | Live metrics in apps: `Stat` / `StatGroup`               |
| `quote`            | One standout testimonial                                    | Several: `testimonial-grid`                              |
| `testimonial-grid` | Two to six testimonials                                     | A single quote: `quote`                                  |
| `split-showcase`   | Two or three page pillars, alternating sides                | Features without a visual: `feature-grid`                |
| `cta-band`         | Once, at the end of a page before the footer                | Mid-page prompts: the section's own actions              |
| `event-list`       | Events or programmes index                                  | A few featured events: `bento`                           |
| `people-grid`      | Boards, teams, advisors, batches                            | Companies: `logo-wall`. One person: `quote`              |
| `plan-comparison`  | Partnership tiers, membership paths                         | Many attributes row by row: `table`                      |
| `news-list`        | News, blog and stories indexes                              | Two or three teasers: `bento`                            |
| `article-layout`   | Posts, stories, startup profiles, legal pages               | Index pages                                              |
| `faq`              | Near the end of apply and partner pages                     | Content every reader needs: put it in the page           |
| `microsite-header` | One-page event or programme microsites, in a `ThemeScope`   | The main site: `site-header`. Apps: `sidebar`            |
| `microsite-footer` | With `microsite-header`                                     | The main site: `site-footer`                             |
| `framed-video`     | A silent hero or showcase film, with its pause control      | Talks, anything with sound: a player with captions       |
| `auth-shell`       | Sign-in, no-access, not-found and invite pages of an app    | The app itself: `sidebar`. Marketing: `site-header`      |

Every link and action in a block takes `external` (new tab, ↗) and `linkProps` (`data-*` analytics
hooks, `onClick`, `prefetch`, `target`/`rel`): wire analytics through them, never by forking a
block. Lists keyed by `id` where names can repeat (`people-grid`, `bento`, `stats-row`). `faq` takes
`defaultValue` and an optional `media`; `split-showcase` fades its media only with `fade`;
`event-list` items take an `image`, `place`, `itemProps` (e.g. `data-testid`) and an optional
`link`; `event-list variant="compact"` is the square-cover tile grid (four columns), and
`filters={false} search={false}` drops the filter row. `hero-split` takes a `label` above the
headline; both heroes draw `guides` with corner crosses by default (part of the look);
`crosses={false}` is only for a dense or secondary hero. `bento` takes `mediaAspect` (media fills a
fixed ratio; wide and row-filling cards keep the row's height) and `fillLastRow`. `article-layout`
takes a `back` slot (a `BackLink`) and breadcrumb `icon`s; inside it wrap components in `not-prose`.

## Primitives (components/ui)

`Section` / `SectionHeader` / `Container` (every section), `GridGuides` (once, behind a hero or
feature band), `Stat` / `StatGroup` (app KPIs; 1–5 columns, per size with
`{ mobile, tablet, desktop, wide }`), `Gauge` (capacity, quota), `StatusDot` (deploy and health),
`Note` (inline callouts; not toasts; `role="status"` for persistent warnings), `Snippet` (commands;
`agentPrompt` adds "Copy for agent"), `MiddleTruncate` (ids, URLs), `ThemeSwitcher` (footer, mobile
menu, settings only), `ThemeScope` (a sub-brand subtree, its popups included), `SmartLink` (your own
link lists, same `external` / `linkProps` contract as the blocks), `BackLink` (once, above a detail
page's title), `SectionLink` ("See all" in a panel header), `PersonAvatar` (every portrait of a
person; initials, never a stock image).

## Anatomy of a section

```tsx
<Section id="programme" divider>
  <div className="flex flex-col gap-12">
    <SectionHeader
      label="Programme"            // optional, sentence case, muted, never tracked capitals
      title="Build your first company in one semester"
      description="Twelve weeks of workshops, mentors and a demo day in front of investors."
      align="split"                // title left, lead right; "start" for apps, "center" rarely
      action={<Link className={buttonVariants({ variant: "outline" })} href="/programme">See the schedule</Link>}
    />
    <FeatureGrid items={…} columns={3} />
  </div>
</Section>
```

## Anti-patterns (and the fix)

| Instead of                                     | Do                                                      |
| ---------------------------------------------- | ------------------------------------------------------- |
| A card around every section                    | `Section` + space or a hairline divider                 |
| A grid of identical cards with icon tiles      | `feature-grid` (ruled), icons inline at 16–20px or none |
| Centred hero followed by a three-card grid     | `hero-split` + one strong proof (stats-row, logo-wall)  |
| `UPPERCASE TRACKED` kickers over every heading | An optional sentence-case `label`, or nothing           |
| A coloured background band per section         | One inverted (`dark`) band at most, per page            |
| Two or three pink buttons                      | One pink; the others `outline` / `ghost`                |
| Repeated KPI boxes with icons and gradients    | `stats-row` (marketing) or `StatGroup` (apps)           |
| Scroll-reveal on every section                 | Nothing moves until the reader acts                     |
