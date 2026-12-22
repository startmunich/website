---
name: start-design-system
description: START Munich design system rules. Use whenever you build, style or review UI in a START Munich app (any startmunich/* repo with a components.json): pages, components, forms, tables, charts, colours, fonts, icons, logos, dark mode or sub-brand themes. Also use before adding or changing anything in components/ui.
---

# START Munich design system

This app's UI comes from the START Munich design system,
[`startmunich/design-system`](https://github.com/startmunich/design-system): a shadcn/ui registry on
**Base UI** (`base-nova`, the shadcn default style) with the START CI applied. Brand values come
from the START CI portal (startglobal.frontify.com); everything the CI does not define is stock
shadcn/ui.

`pnpm lint:check` enforces most rules below (`eslint.design-system.js`). If the linter and this file
disagree, the linter wins; tell the user so the design-system repo can be fixed.

## Before writing UI

1. **Use an existing component.** `src/components/ui/` (or `components/ui/`) holds the design-system
   components. Read the file before using it: the props are Base UI's, not Radix's.
2. **Missing one?** Install it from the registry, never from shadcn directly and never by hand:

   ```bash
   pnpm dlx shadcn@latest add startmunich/design-system/<name>
   ```

   List what exists with `pnpm dlx shadcn@latest view startmunich/design-system/<name>` or the
   registry index (`registry.json` in the design-system repo). Private repo: needs `gh auth login`
   (or `GH_TOKEN`).

3. **Compose, don't fork.** Build app-specific components in `src/components/<feature>/` out of the
   `ui` primitives. Do not edit files in `components/ui/`: they are vendored from the registry and
   overwritten on update. A change every app needs goes to the design-system repo as a PR.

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
  `font-[…]`.
- Radius: the scale `rounded-sm` … `rounded-4xl`, all derived from `--radius`. No `rounded-[…]`.
- Icons: **Lucide only** (`lucide-react`). Size via the component defaults or `size-*`.
- Logo: `<Logo />` / `<LogoMark />` from `components/logo`, never an `<img>` of a downloaded file.
  CI rules: minimum width 18px, clear space equal to the cap height of the "S", and to show START on
  its own use the circular emblem (`LogoMark`), never the wordmark alone.

## Base UI, not Radix

- No `asChild`. Polymorphism goes through `render`:
  `<Button nativeButton={false} render={<Link href="/x" />}>Open</Button>` (set
  `nativeButton={false}` whenever `Button` renders something that is not a `<button>`, such as a
  link, so Base UI applies link semantics instead of button ones),
  `<DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>…</DropdownMenuTrigger>`.
- Never import `radix-ui` or `@radix-ui/*`.
- No hand-styled `<button>`, `<input>`, `<select>`, `<textarea>`: use `Button`, `Input`,
  `NativeSelect`/`Select`, `Textarea`, `Checkbox`, `Switch`, `RadioGroup`, `Field` for labels and
  errors.
- `Tooltip` needs `TooltipProvider` once at the app root.

## Sub-brands

START Global, Hack, Summit and Fellowship are classes that re-map the tokens:
`<section className="theme-hack">…</section>`. Install with
`pnpm dlx shadcn@latest add startmunich/design-system/theme-hack`. Never hard-code a sub-brand's
colours.

## Updating

```bash
pnpm dlx shadcn@latest add startmunich/design-system/<name> --diff   # what changed upstream
pnpm dlx shadcn@latest add startmunich/design-system/<name> --overwrite
```

Pin with a tag for reproducible installs: `startmunich/design-system/button#v1.0.0`.
