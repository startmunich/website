---
name: start-ui
description: START Munich UI rules. Use whenever you build, style or review UI in a START Munich app (any startmunich/* repo with a components.json): pages, components, blocks, forms, tables, charts, colours, type, layout, fonts, icons, logos, dark mode or sub-brand themes. Also use before adding or changing anything in components/ui or components/blocks. Pair with the start-brand skill for voice, patterns and the review checklist.
---

# START Munich UI

This app's UI comes from the START Munich UI, [`startmunich/ui`](https://github.com/startmunich/ui):
a shadcn/ui registry on **Base UI** (`base-nova`, the shadcn default style) with the START CI
applied. Brand values come from the START CI portal (startglobal.frontify.com); everything the CI
does not define is stock shadcn/ui.

`pnpm lint:check` enforces most rules below (`eslint.ui.mjs`). If the linter and this file disagree,
the linter wins; tell the user so `startmunich/ui` can be fixed.

This skill is the _how_ (tokens, components, mechanics). The **`start-brand`** skill
(`.claude/skills/start-brand/SKILL.md`) is the _what and why_: identity, voice, colour and type
judgment, layout, the block catalogue and the review checklist to run before you finish. Read both.
Live docs: https://ui.startmunich.de (Markdown twins: `/index.md`, `/brand.md`, `/llms.txt`).

## Before writing UI

1. **Use an existing block or component.** `components/blocks/` holds page sections (site header,
   heroes, feature grid, CTA band, footer, …; content in props), `components/ui/` the START Munich
   UI components. Read the file before using it: the props are Base UI's, not Radix's.
2. **Missing one?** Install it from the registry, never from shadcn directly and never by hand:

   ```bash
   pnpm dlx shadcn@latest add startmunich/ui/<name>
   ```

   Find items with `pnpm dlx shadcn@latest search startmunich/ui -q <query>` and read one with
   `pnpm dlx shadcn@latest view startmunich/ui/<name>`. With the shadcn MCP server (`.mcp.json`:
   `{"mcpServers":{"shadcn":{"command":"pnpm","args":["dlx","shadcn@latest","mcp"]}}}`), call
   `search_items_in_registries` / `view_items_in_registries` with `registries: ["startmunich/ui"]`.
   Private repo: needs `gh auth login` (or `GH_TOKEN`).

3. **Compose, don't fork.** Build app-specific components in `src/components/<feature>/` out of the
   `ui` primitives. Do not edit vendored files: they come from the registry and are overwritten on
   update. A change every app needs goes to `startmunich/ui` as a PR.

### Vendored files

The registry installs these; never hand-edit, lint or format them (`startUi.vendored` in
`eslint.ui.mjs` exports the same globs; the ESLint config already skips them):

```
components/ui/**            components/blocks/**         components/logo.tsx
components/mode-toggle.tsx  components/theme-provider.tsx  lib/fonts.ts
lib/utils.ts                lib/highlighter.tsx          hooks/use-mobile.ts
hooks/use-highlighted-code.ts  eslint.ui.mjs
```

Add the same paths (under `src/` if the app uses it) to `.prettierignore`, and spread
`startUi.vendored` into any other ESLint config block that would lint them. Registry files use
shadcn's style (double quotes, no semicolons); re-running `shadcn init`/`add --overwrite` rewrites
them that way. That churn is expected: leave it, or revert it in the diff, but do not reformat
vendored files to the app's style.

## Colour

Only semantic tokens, as Tailwind utilities:

| Token                                            | Use                                                         |
| ------------------------------------------------ | ----------------------------------------------------------- |
| `background` / `foreground`                      | Page and body text                                          |
| `muted-foreground`                               | Secondary text (≥ 6.8:1 in light, ≥ 7:1 in dark)            |
| `surface-subtle`                                 | Page wells: footer, sidebar, code                           |
| `card`, `popover` (+ `-foreground`)              | Raised and floating surfaces                                |
| `primary` / `primary-foreground`                 | Razzmatazz `#D0006F`: **the one** main action per view      |
| `link`                                           | Pink text (links, a highlighted figure); AA in both modes   |
| `secondary`, `muted`, `accent` (+ `-foreground`) | Quiet fills, hover and selected states                      |
| `destructive` (+ `-foreground`)                  | Errors and destructive actions                              |
| `success`, `warning`, `info` (+ `-foreground`)   | Status, always with a word or icon                          |
| `border`, `border-strong`, `input`, `ring`       | Hairlines, hover borders, control borders, focus            |
| `chart-1` … `chart-5` (+ `-foreground`)          | Data series in this order; `-foreground` for text on a fill |
| `sidebar-*`                                      | The `Sidebar` component                                     |
| `brand-stratos`, `brand-razzmatazz`, …           | Raw CI palette: only where colour must not follow mode      |

- **Never** Tailwind palette colours (`bg-blue-500`), hex/rgb/oklch literals, arbitrary colours
  (`bg-[#…]`) or inline `style={{ color }}`. Need a tier? Use opacity: `text-foreground/70`.
- Charts: `var(--chart-1)` … in configs, never hex.
- **Pink text is `text-link`**, never `text-primary` (pink on Stratos is 3.8:1; `link` is lifted).
- One pink action per view: `Button` default variant once; others `outline`/`ghost`/`secondary`.
  Dense product toolbars use `variant="contrast"` (foreground on background) for their main action.
- CI: no more than three colours in one design. Pink is the accent, not a background.
- Dark mode sits on Stratos navy. Light/dark come from `ThemeProvider` (class strategy). Never
  branch on the theme in JS to pick colours; tokens already switch.

## Type

The Geist family on Geist's named scale. Every class sets size, line height, tracking and weight:

| Class                                        | Use                                                   |
| -------------------------------------------- | ----------------------------------------------------- |
| `text-display-{72,64,56,48,40,32,24,20}`     | Marketing headings, weight 450, tight tracking        |
| `text-heading-{72…14}`                       | App and docs headings, weight 600                     |
| `text-copy-{24,20,18,16,14,13}`              | Multi-line text (apps default to 14, marketing 16–18) |
| `text-label-{20,18,16,14,13,12}`             | Single lines: nav, menus, table cells, metadata       |
| `text-button-{16,14,12}`                     | Custom controls only                                  |
| `text-copy-14-mono`, `text-label-13-mono`, … | Code, commands and ids in Geist Mono                  |

- Sentence case. No `uppercase` + `tracking-*` eyebrows, no `font-black`/`font-extrabold`, no
  `text-[17px]` (all lint errors). Headings balance and copy pretty-wraps by default.
- Numbers: `tabular-nums` on Geist Sans. `font-mono` only for code, ids, paths and keys.
- **Don't put `text-<role>` classes on vendored components that set a text colour** (`Button`,
  `Badge`, `TabsTrigger`, `Input`, …): they merge classes with shadcn's stock `cn`, which reads
  `text-label-14` as a colour and drops theirs (lint error). Use their `size` prop, or wrap the text
  in a `<span>`. Your own code imports `cn` from `@/lib/utils`, which knows the scale.
- `font-serif` (Geist Serif) for editorial display ≥ 32px only; `font-pixel` (Geist Pixel) for one
  display moment ≥ 24px. Load fonts once with `fontVariables` from `@/lib/fonts` on `<html>`. No
  other faces, no `font-[…]`, no extra `next/font` loads.
- Geist and Geist Mono are variable fonts: outlined text (`-webkit-text-stroke`) shows the glyphs'
  internal contour overlaps. Don't stroke them.

## Layout, materials, motion

- `page-container` (or `<Container>`): 1400px content, 24px margins. `Container size="article"`:
  680px. `<Section>` gives 120/96/64px vertical rhythm (`section-y`); `divider` adds a hairline.
  `<SectionHeader title description label action align size>` for every section heading.
- `grid-page`: 4/6/12 columns with 24px gutters. `grid-ruled grid-cols-*`: peers divided by 1px
  lines instead of cards. `<GridGuides>` draws the columns (once per page at most).
- `h-header` is the 64px header height; `max-w-page`, `max-w-article` for widths.
- Surfaces by height: `material-base` (= `shadow-border`, a hairline), `material-small`, `-medium`,
  `-large`, `-tooltip`, `-menu`, `-modal`, `-fullscreen`. No custom `shadow-[…]`.
- Radius: `--radius` is 0.5rem: `rounded-md` 6px controls, `rounded-lg` surfaces, `rounded-xl` menus
  and modals. No `rounded-[…]` (`rounded-[inherit]` is fine).
- Motion: `transition`/`transition-colors`, never `transition-all` (lint error). `ease-swift`,
  `animate-scale-in`, `animate-fade-in`; durations `--duration-fast`, `--duration-popover`,
  `--duration-overlay` (150/200/300ms). Reduced motion is honoured globally.

## START components

Install with `pnpm dlx shadcn@latest add startmunich/ui/<name>`; all land in `components/ui/`:

| Item              | What                                                                    |
| ----------------- | ----------------------------------------------------------------------- |
| `section`         | `Container`, `Section`, `SectionHeader`                                 |
| `grid-guides`     | Visible column guides for a hero or feature band                        |
| `theme-switcher`  | Light / System / Dark radio, for the footer, mobile menu or settings    |
| `stat`            | `Stat` (label, value, unit, trend, description) and `StatGroup` (ruled) |
| `gauge`           | Ring gauge with 80/95% thresholds, `null` = loading                     |
| `status-dot`      | Coloured dot + label for deploy/health states                           |
| `note`            | Inline callout (default/info/success/warning/error), optional action    |
| `snippet`         | Copyable command, with an optional "Copy for agent" prompt              |
| `middle-truncate` | Truncates ids and URLs in the middle                                    |

`Button` adds `variant="contrast"` and `size="xl"` (marketing pill CTAs with `rounded-full`).

Blocks (`registry:block`, into `components/blocks/`; content in props, no copy baked in): see the
pattern catalogue in the start-brand skill (`references/patterns.md`) or `/brand.md`.

## Icons and logo

- Icons: **Lucide only** (`lucide-react`). Size via the component defaults or `size-*`. Lucide has
  no brand logos (LinkedIn, Slack, Notion, GitHub, …): put each as a small SVG component in
  `src/components/brand-icons/` (`fill="currentColor"`, `aria-hidden`, `size-*` like Lucide), or
  take the path data from `simple-icons`. Never add `react-icons` or another icon set for them. A
  brand's own colour on its logo is a deliberate exception: disable the line with a reason.
- Logo: `<Logo />` / `<LogoMark />` from `components/logo`, never an `<img>` of a downloaded file.
  CI rules: minimum width 18px, clear space equal to the cap height of the "S", and to show START on
  its own use the circular emblem (`LogoMark`), never the wordmark alone.

## Base UI, not Radix

- No `asChild`. Polymorphism goes through `render`:
  `<DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>…</DropdownMenuTrigger>`.
- **Links that look like buttons are links:**
  `<Link href="/x" className={buttonVariants({ variant: "outline", size: "sm" })}>Open</Link>`
  (`buttonVariants` from `@/components/ui/button`; same for `<a>`). Never
  `<Button render={<Link />}>`: Base UI's `Button` gives whatever it renders `role="button"`, so the
  link stops being announced and behaving as a link. The linter flags it.
- Never import `radix-ui` or `@radix-ui/*`.
- No hand-styled `<button>`, `<input>`, `<select>`, `<textarea>`: use `Button`, `Input`,
  `NativeSelect`/`Select`, `Textarea`, `Checkbox`, `Switch`, `RadioGroup`, `Field` for labels and
  errors.
- `Tooltip` needs `TooltipProvider` once at the app root. Radix `delayDuration` is `delay`.
- Labels inside menus and lists must sit in their group: `DropdownMenuLabel` inside
  `DropdownMenuGroup` (same for `ContextMenuLabel`, `MenubarLabel`, `SelectLabel` in `SelectGroup`,
  `ComboboxLabel` in `ComboboxGroup`). Base UI throws at runtime otherwise; the linter flags it.
- Menu items: Radix `onSelect` is `onClick` on `DropdownMenuItem`.
- `Select`: pass `items` (`{ value: label }` or `[{ value, label }]`) to `Select` so `SelectValue`
  shows the label rather than the raw value; "no selection" is `null`, not `""`, and `onValueChange`
  can receive `null`. For a plain form field prefer `NativeSelect`.
- Dialog, Popover, Sheet, Tooltip triggers: `render={<Button … />}` instead of `asChild`.
- `Checkbox`, `Switch` and `Radio` render a `<span>` plus a hidden `<input>`; an `id` you pass lands
  on the hidden input. `<Label htmlFor>` still works, but tests should find them with
  `getByRole('checkbox' | 'switch' | 'radio', { name })`, not `#id` or a click on the input.
- `<fieldset disabled>` does not disable Base UI controls (they are not native form elements): pass
  the same `disabled` to every `Checkbox`, `Switch`, `RadioGroup`, `Select`, … inside it.
- State attributes differ from Radix: `data-open` / `data-closed`, `data-checked` /
  `data-unchecked`, `data-active`, `data-disabled`, `data-starting-style` / `data-ending-style`.
  There is no `data-state`. Use these in CSS (`data-open:…`) and e2e selectors (`[data-open]`, not
  `[data-state="open"]`). A closing popover or menu is still in the DOM (and may still have role
  `dialog`) until its exit animation ends: target dialogs by accessible name.

## Sub-brands

START Global, Hack, Summit and Fellowship are classes that re-map the tokens:
`<section className="theme-hack">…</section>`. Install with
`pnpm dlx shadcn@latest add startmunich/ui/theme-hack`. Never hard-code a sub-brand's colours.

## App-level wrappers

Registry components stay generic (Card has no link variant). When a product surface needs more (a
clickable card), first check the blocks, then write a small wrapper in `src/components/<feature>/`
or `src/components/primitives/` built from the registry components and tokens, e.g.
`<Link href={href} className="block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50"><Card>…</Card></Link>`
Never copy or edit `components/ui/*` for it; if several apps need the same wrapper, propose it to
START Munich UI.

## Installing without clobbering app files

`shadcn init` and `add` write to fixed paths and can replace or shadow files the app already has:

- `lib/utils.ts` (from `base`/`utils`): if the app has a `lib/utils/` directory, the new file
  shadows its `index.ts` (`@/lib/utils` now resolves to the file). Before installing, move `cn` into
  the directory (`lib/utils/index.ts` re-exporting `cn` from the `cn` package) and delete the
  generated `lib/utils.ts`, or rename the app's directory.
- `hooks/use-mobile.ts`, `components/theme-provider.tsx`, `components/mode-toggle.tsx`, the root
  layout and `globals.css`: an app version with the same path is overwritten (with `--overwrite`) or
  merged. Rename app files that only share the name first.
- Always run with `--dry-run` or `--diff` first, then check `git status` / `git diff` after
  `init`/`add` and restore anything that is not a vendored file.

## ESLint composition

`startUi()` sets `no-restricted-syntax` and `no-restricted-imports`. ESLint keeps only the last
config block's entries for a rule, so a second block in the app would drop START's selectors (or the
other way round). Pass the app's own entries in instead:
`startUi({ css, restrictedSyntax: [{ selector, message }], restrictedImports: { paths, patterns } })`.
`startUi.restrictedSyntax` / `startUi.restrictedImports` expose START's entries for configs that
must compose them by hand.

## Updating

From v3 the registry no longer ships `eslint.design-system.{mjs,js}` or the `designSystem` alias.
Delete `.claude/skills/start-design-system/` and `eslint.design-system.*` if an app still has them,
and import `startUi` from `./eslint.ui.mjs`.

```bash
pnpm dlx shadcn@latest add startmunich/ui/<name> --diff   # what changed upstream
pnpm dlx shadcn@latest add startmunich/ui/<name> --overwrite
```

To re-apply `base` in an app that already has `components.json`, use
`pnpm dlx shadcn@latest add startmunich/ui/base --overwrite`: `init --force` regenerates
`components.json` and resets custom aliases (e.g. `aliases.hooks`).

Pin with a release tag for reproducible installs: `startmunich/ui/button#v3.0.0` (releases and
changelog: https://github.com/startmunich/ui/releases). Unpinned installs follow `startmunich/ui`'s
`main` branch. A major version bump means renamed or removed items, props or tokens: read the
release notes before updating across a major.
