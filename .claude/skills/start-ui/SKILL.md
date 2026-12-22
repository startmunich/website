---
name: start-ui
description: START Munich UI rules. Use whenever you build, style or review UI in a START Munich app (any startmunich/* repo with a components.json): pages, components, forms, tables, charts, colours, fonts, icons, logos, dark mode or sub-brand themes. Also use before adding or changing anything in components/ui.
---

# START Munich UI

This app's UI comes from the START Munich UI, [`startmunich/ui`](https://github.com/startmunich/ui):
a shadcn/ui registry on **Base UI** (`base-nova`, the shadcn default style) with the START CI
applied. Brand values come from the START CI portal (startglobal.frontify.com); everything the CI
does not define is stock shadcn/ui.

`pnpm lint:check` enforces most rules below (`eslint.ui.mjs`). If the linter and this file disagree,
the linter wins; tell the user so `startmunich/ui` can be fixed.

## Before writing UI

1. **Use an existing component.** `src/components/ui/` (or `components/ui/`) holds the START Munich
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
components/ui/**            components/logo.tsx          components/mode-toggle.tsx
components/theme-provider.tsx  lib/fonts.ts             lib/utils.ts
hooks/use-mobile.ts         hooks/use-highlighted-code.ts  eslint.ui.mjs
```

Add the same paths (under `src/` if the app uses it) to `.prettierignore`, and spread
`startUi.vendored` into any other ESLint config block that would lint them. Registry files use
shadcn's style (double quotes, no semicolons); re-running `shadcn init`/`add --overwrite` rewrites
them that way. That churn is expected: leave it, or revert it in the diff, but do not reformat
vendored files to the app's style.

## Colour

Only semantic tokens, as Tailwind utilities:

| Token                                            | Use                                                    |
| ------------------------------------------------ | ------------------------------------------------------ |
| `background` / `foreground`                      | Page and body text                                     |
| `card`, `popover` (+ `-foreground`)              | Raised and floating surfaces                           |
| `primary` / `primary-foreground`                 | START Munich pink (Razzmatazz `#D0006F`): main action  |
| `secondary`, `muted`, `accent` (+ `-foreground`) | Quiet fills, secondary text, hover states              |
| `destructive`                                    | Errors and destructive actions                         |
| `border`, `input`, `ring`                        | Hairlines, control borders, focus                      |
| `chart-1` … `chart-5`                            | Data series, in this order                             |
| `sidebar-*`                                      | The `Sidebar` component                                |
| `brand-stratos`, `brand-razzmatazz`, …           | Raw CI palette: only where colour must not follow mode |

- **Never** Tailwind palette colours (`bg-blue-500`), hex/rgb/oklch literals, arbitrary colours
  (`bg-[#…]`) or inline `style={{ color }}`. Need a tier? Use opacity: `text-foreground/70`.
- Charts: `var(--chart-1)` … in configs, never hex.
- **Status colours (success, warning) are not tokens here**: neither shadcn nor the CI defines them.
  Prefer what exists: `destructive` for errors, `primary`/`muted` and an icon plus text for the
  rest. If the app really needs them, add them once in its own `globals.css`, outside the block
  `base` installs, in this shape (shadcn's green-600/amber-600 in light, green-400/amber-300 in
  dark), and use `bg-success text-success-foreground`, `text-warning`, … everywhere:

  ```css
  :root {
    --success: oklch(0.627 0.194 149.214);
    --success-foreground: oklch(1 0 0);
    --warning: oklch(0.666 0.179 58.318);
    --warning-foreground: oklch(1 0 0);
  }
  .dark {
    --success: oklch(0.792 0.209 151.711);
    --success-foreground: oklch(0.145 0 0);
    --warning: oklch(0.828 0.189 84.429);
    --warning-foreground: oklch(0.145 0 0);
  }
  @theme inline {
    --color-success: var(--success);
    --color-success-foreground: var(--success-foreground);
    --color-warning: var(--warning);
    --color-warning-foreground: var(--warning-foreground);
  }
  ```

  Same names in every app (`success`, `warning`, each with `-foreground`), so they can move into
  START Munich UI later without renaming. Never one-off palette classes (`text-green-600`).

- CI: no more than three colours in one design. Pink is the accent, not a background.
- Dark mode sits on Stratos navy. Pink **text** on dark surfaces is only 3.8:1: use `text-primary`
  there for ≥18px or bold text and icons only; small links stay `text-foreground underline`.
- Light/dark come from `ThemeProvider` (class strategy). Never branch on the theme in JS to pick
  colours; tokens already switch.

## Type, radius, icons, logo

- Fonts: the **Geist** family. `font-sans` (Geist, also headings via `font-heading`) for all text,
  `font-mono` (Geist Mono) for ids, code and tabular figures, `font-serif` (Geist Serif) only for
  editorial accents such as quotes, `font-pixel` (Geist Pixel) only for large display moments, never
  body text. Load them once with `fontVariables` from `@/lib/fonts` on `<html>`. No other faces, no
  `font-[…]`, and no extra `next/font` loads in the layout.
- Geist and Geist Mono are variable fonts: outlined text (`-webkit-text-stroke`) shows the glyphs'
  internal contour overlaps. For outlined display text use a static weight (e.g. Geist Pixel, or a
  filled weight with no stroke) instead of stroking the variable face.
- Radius: the scale `rounded-sm` … `rounded-4xl`, all derived from `--radius`. No `rounded-[…]`
  (`rounded-[inherit]` is fine).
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

Registry components stay generic (Card has no link variant; Button sizes are app-UI sized). When a
product surface needs more (a clickable card, larger marketing buttons), write a small wrapper in
`src/components/<feature>/` or `src/components/primitives/` built from the registry components and
tokens, e.g.
`<Link href={href} className="block rounded-xl focus-visible:ring-3 focus-visible:ring-ring/50"><Card>…</Card></Link>`
or a `MarketingButton` that passes `className="h-11 px-6 text-base"` to `Button`. Never copy or edit
`components/ui/*` for it; if several apps need the same wrapper, propose it to START Munich UI.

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

Older apps may still have `.claude/skills/start-design-system/` and `eslint.design-system.{mjs,js}`
from when this was `startmunich/design-system`. After installing `startmunich/ui/guardrails`, delete
them and import `startUi` from `./eslint.ui.mjs` (`designSystem` is a deprecated alias).

```bash
pnpm dlx shadcn@latest add startmunich/ui/<name> --diff   # what changed upstream
pnpm dlx shadcn@latest add startmunich/ui/<name> --overwrite
```

To re-apply `base` in an app that already has `components.json`, use
`pnpm dlx shadcn@latest add startmunich/ui/base --overwrite`: `init --force` regenerates
`components.json` and resets custom aliases (e.g. `aliases.hooks`).

Pin with a release tag for reproducible installs: `startmunich/ui/button#v1.1.0` (releases and
changelog: https://github.com/startmunich/ui/releases). Unpinned installs follow `startmunich/ui`'s
`main` branch. A major version bump means renamed or removed items, props or tokens: read the
release notes before updating across a major.
