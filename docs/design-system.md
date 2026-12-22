# Design system

The START Munich site is built on the shared
[START Munich design system](https://github.com/startmunich/design-system) (private): a shadcn/ui
registry with the START CI colours, the Geist type family and the `base-nova` components on Base UI.
This page is the website's reference on top of it. If you are about to write a hex value, a
`rounded-[…]`, an inline `style`, or a hand-styled `<button>`, there is almost certainly a token or
component for it below, and `pnpm lint` will tell you so (`eslint.design-system.js`).

Stack: **Tailwind CSS 4** (CSS-first config, no `tailwind.config.ts`) + **shadcn/ui on Base UI**
(`base-nova` style, `@base-ui/react`) + **React 19**. The agent-facing rules are in
`.claude/skills/start-design-system/SKILL.md`, installed from the registry.

## Tokens

All tokens live in [`app/globals.css`](../app/globals.css), in three layers:

1. **Design-system tokens** (`:root` light, `.dark` dark): installed by
   `pnpm dlx shadcn@latest init startmunich/design-system/base`. Don't edit them here; change them
   in the design-system repo and re-run the init. The site is dark-only, so `<html>` always carries
   `.dark` and only the dark values apply.
2. **Website layer**: the site-only tokens (`--surface`, `--success`) and the sub-brand themes.
3. **Tailwind theme** (`@theme inline`): exposes the tokens as utilities (`bg-primary`,
   `text-muted-foreground`, `rounded-2xl`, `shadow-glow`, …).

### Colour

| Utility                                     | Role                                                        |
| ------------------------------------------- | ----------------------------------------------------------- |
| `bg-background` / `text-foreground`         | Page background (Stratos `#00002c`) and body text           |
| `bg-primary` / `text-primary`               | Munich Razzmatazz `#d0006f`: CTAs, eyebrows, affixes        |
| `text-primary-foreground`                   | Text on a primary fill                                      |
| `bg-secondary`                              | Quiet navy fill                                             |
| `bg-card`                                   | Raised surface (navy, one step up from the page)            |
| `bg-surface`                                | Site-only alias of `card`, for `Card variant="solid"`       |
| `bg-popover`                                | Floating surface (menus, popovers, sheets)                  |
| `bg-muted` / `text-muted-foreground`        | Subdued fill / secondary text                               |
| `bg-accent`                                 | Hover fill for interactive surfaces                         |
| `border-border` / `border-input`            | Hairlines / form-control borders                            |
| `ring-ring`                                 | Focus ring                                                  |
| `text-success` / `text-destructive`         | Status (`success` is site-only; the CI defines none)        |
| `bg-chart-1` … `bg-chart-5`                 | Data series (CI network colours), e.g. event kinds          |
| `bg-brand-razzmatazz`, `text-brand-stratos` | Raw CI palette, only where a colour must not follow a theme |
| `text-linkedin`, `text-instagram`           | Third-party marks                                           |

Use opacity modifiers for tiers (`text-foreground/80`, `border-primary/30`) rather than new colours.
White text over photography (`text-white`) is the one intentional exception, because it must not
follow a theme.

### Radius

One knob, `--radius` (`0.625rem`, shadcn's default, from the design system); the scale is derived
from it with shadcn's multipliers.

| Utility        | Used for                                   |
| -------------- | ------------------------------------------ |
| `rounded-lg`   | Buttons, inputs, selects, tabs             |
| `rounded-xl`   | Portraits, logo tiles, icon tiles          |
| `rounded-2xl`  | Cards                                      |
| `rounded-3xl`  | Feature panels, CTA banners, hero media    |
| `rounded-full` | Badges, pills, avatars, `shape="pill"` CTA |

No arbitrary radii (`rounded-[1.75rem]`). A sub-brand that needs squarer or rounder corners changes
`--radius`, not the classes.

### Typography

The **Geist** family from the design system: `font-sans` (Geist) for everything, `font-mono` (Geist
Mono) for Labs and figures, `font-serif` / `font-pixel` available but unused. They are loaded once
by `fontVariables` from [`lib/fonts.ts`](../lib/fonts.ts) (vendored) on `<html>`. The one addition
is a static Geist Black cut in [`app/fonts.ts`](../app/fonts.ts), used only by `text-outline`: the
variable font's overlapping contours show through `-webkit-text-stroke`. Use the components, not raw
sizes:

| Component                  | Renders                                                |
| -------------------------- | ------------------------------------------------------ |
| `<Heading size="display">` | Page hero title. `h1` by default.                      |
| `<Heading size="h1">`      | Standalone page title (legal, 404).                    |
| `<Heading size="h2">`      | Section title. Uppercase, black weight.                |
| `<Heading size="h3">`      | Sub-section / feature title.                           |
| `<Heading size="h4">`      | Card title.                                            |
| `<Eyebrow>`                | Tracked pink label above a title (`tracking-eyebrow`). |
| `<Text variant="lead">`    | Intro paragraph.                                       |
| `<Text>` (`body`)          | Running copy.                                          |
| `<Text variant="small">`   | Card copy.                                             |
| `<Text variant="label">`   | Tracked uppercase metadata (stat labels, roles).       |
| `text-2xs`                 | The one step below `text-xs`, for dense metadata.      |
| `text-outline`             | Hollow display type for the second half of a title.    |

`Heading` picks its element from `size`; override the semantic level with `as` (`as="h3"`).

### Spacing and layout

| Component           | Owns                                                                  |
| ------------------- | --------------------------------------------------------------------- |
| `<Section spacing>` | Vertical rhythm: `sm` (48/64px), `default` (64/96px), `lg` (80/112px) |
| `<Container size>`  | Gutter (16/24/32px) and width: `prose`, `narrow`, `default`, `wide`   |
| `<SectionHeader>`   | Eyebrow + title + description + actions, with a consistent bottom gap |

Pages are a stack of `Section`s. Nothing else on a page sets outer padding or `mx-auto`. Grids use
`gap-6` for cards and `gap-4` for dense tiles.

### Motion and elevation

`shadow-glow` (primary-coloured hover glow), `shadow-card`, `animate-marquee[-reverse|-vertical]`,
`animate-blob`, `animate-fly-in`, `animate-fade-in-up`, and the `reveal` utility. Everything that
moves respects `prefers-reduced-motion`.

## Sub-brand themes

START Labs, START Hack Munich and Road to START Summit keep their own look by re-mapping the same
semantic tokens under a class, so every shared component works inside them unchanged:

| Class         | Look                                                    |
| ------------- | ------------------------------------------------------- |
| `.theme-labs` | Black, teal accent, mono body copy, near-square corners |
| `.theme-rtsh` | Deep teal, mint accent                                  |
| `.theme-rtss` | Midnight navy, Razzmatazz accent, poster-style layout   |

Wrap the microsite root in the class. Do not hard-code a sub-brand's colours in markup.

These three are campaign looks specific to the website and live in `app/globals.css`, not in the
design system (which ships its own `theme-global`, `theme-hack`, `theme-summit` and
`theme-fellowship` from the CI).

**Re-declare every token a sub-brand changes.** A `var()` in a custom property is substituted where
it is declared and the result is inherited, so a theme that changes `--foreground` must set
`--card-foreground` and `--popover-foreground` alongside it, and declare `--ring` itself.

## Components

### Design-system components: `components/ui/` (vendored)

shadcn/ui `base-nova` components on Base UI, installed verbatim from the design-system registry.
**Never edit them here**: they are overwritten on update, and ESLint and Prettier skip them so
`--diff` shows only real upstream changes. Polymorphism goes through Base UI's `render` prop, not
`asChild`.

```bash
pnpm dlx shadcn@latest add startmunich/design-system/<name>              # add one
pnpm dlx shadcn@latest add startmunich/design-system/<name> --diff       # what changed upstream
pnpm dlx shadcn@latest add startmunich/design-system/<name> --overwrite  # update
```

Never plain `shadcn add <name>`: that pulls stock shadcn, not START's. Also vendored:
`components/logo.tsx` (`Logo`, `LogoMark`), `components/theme-provider.tsx`, `lib/fonts.ts`,
`lib/utils.ts`, `eslint.design-system.js`.

In use: `Accordion`, `Avatar`, `Dialog`, `Empty`, `Field`, `Input`, `NavigationMenu`, `Popover`,
`Progress`, `Select`, `Separator`, `Sheet`, `Skeleton`, `Spinner`, `Tabs`, `ToggleGroup`, `Tooltip`
(plus `Button` under the site button).

### Website primitives: `components/primitives/`

The site's own building blocks, composed from `components/ui/` where it fits:

| Component                                         | Notes                                                                                                                                                                                                                                      |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Button`, `ButtonLink`                            | The design-system `Button` with the site's sizes and variants `default`, `inverse`, `outline`, `soft`, `ghost`, `link`, `destructive`; sizes `sm`/`default`/`lg`/`icon*`; `shape="pill"`. `ButtonLink` handles internal vs external links. |
| `Input`, `SelectTrigger` (+ the other `Select*`)  | Design-system controls at the site's 44px control size                                                                                                                                                                                     |
| `FilterChip`                                      | Pill `ToggleGroupItem` for category filters                                                                                                                                                                                                |
| `Badge`                                           | `default`, `secondary`, `soft`, `outline`, `glass`, `success`, `destructive`; two sizes                                                                                                                                                    |
| `Card` (+ `CardMedia`, `CardHeader`, …)           | `variant` `default`/`highlight`/`glass`/`solid`, `size`, `interactive`, `render` for whole-card links                                                                                                                                      |
| `Pagination`, `ScrollArea`                        | Button-based pager and a scroll area with a `viewportRef`, for `Pager` and `HorizontalScroller`                                                                                                                                            |
| `Heading`, `Eyebrow`, `Text`                      | The type scale                                                                                                                                                                                                                             |
| `Section`, `Container`, `SectionHeader`           | Layout                                                                                                                                                                                                                                     |
| `Reveal`, `Marquee`                               | Scroll-in and infinite ticker                                                                                                                                                                                                              |
| `IconTile`, `BulletList`, `Prose`, `NoiseTexture` | Small content patterns                                                                                                                                                                                                                     |

`Badge`, `Card`, `Pagination` and `ScrollArea` are app-owned (built on Base UI) because the
design-system versions lack what the site uses; each file says why. Before adding another one, check
whether the registry already has it.

### Site composites: `components/site/`

Built only from primitives and tokens.

| Component                                                          | Used for                                                                       |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `SiteChrome`, `SiteHeader`, `SiteFooter`                           | Header (NavigationMenu + mobile Sheet) and footer, rendered from `lib/site.ts` |
| `MicrositeFooter`                                                  | Footer for standalone event microsites                                         |
| `PageHero`                                                         | Photographic page header with an optional `aside`                              |
| `HeroStats`, `HeroStat`, `StatCard`, `StatValue`, `AnimatedNumber` | Figures with brand-coloured affixes                                            |
| `CtaBanner`, `BrandPanel`                                          | Closing call to action and the brand feature surface                           |
| `FeatureCard`                                                      | Icon + title + copy tiles in bento grids                                       |
| `ProfileCard`                                                      | People: boards, advisors, batches (`stacked` or `overlay`)                     |
| `EventCard`, `NewsCard`, `TestimonialCard`                         | Content cards                                                                  |
| `LogoImage`, `LogoTile`                                            | Logos with a name fallback, and the white logo plate                           |
| `Faq`                                                              | Accordion of question cards                                                    |
| `InfoPopover`                                                      | (i) explainer that works on hover and tap                                      |
| `Pager`                                                            | Windowed client-side pagination                                                |
| `HorizontalScroller`                                               | Horizontal row with a brand scrollbar and drag-to-scroll                       |
| `SocialLinks`, `EmptyState`                                        | Social profiles; empty data states                                             |

### Page-specific components

Colocated with their route in `app/<route>/` (PascalCase files, matching the existing convention).
Pages render Server Components by default and keep interactivity in small client islands, e.g.
`app/home/NewsSection.tsx`, `app/members/BoardsSection.tsx`, `app/labs/JourneyTimeline.tsx`.

## Rules

- **No hex values or arbitrary colours in markup.** Use a semantic token. Brand colours belong in
  the design system; site-only tokens go in the website layer of `globals.css`.
- **No inline `style`** except for values computed at runtime (a CMS colour, a marker position, a
  stagger delay). Leave a comment saying why.
- **No hand-styled interactive elements.** Buttons, links-as-buttons, toggles, tabs, accordions and
  menus come from `components/ui/` or `components/primitives/`. The few whole-surface `<button>`s
  (profile cards, timeline nodes, picker tiles) carry an `eslint-disable-next-line` with the reason.
- **One `<main>` per page**, owned by `SiteChrome`. Pages render sections, not `<main>`.
- **Navigation and site links** (`siteLinks`, `mainNav`, `standaloneRoutes`) live in
  [`lib/site.ts`](../lib/site.ts).
- Run `pnpm format:write`: Prettier sorts classes using the theme in `globals.css`
  (`tailwindStylesheet`), so custom tokens sort correctly.
