# Colour

Design in neutrals; spend colour only where it means something. The tokens already pass WCAG AA in
light, dark and every sub-brand (`pnpm contrast:check` in startmunich/ui), so use them as pairs and
don't invent tints.

## The palette and its jobs

| Token                                       | Job                                                                              |
| ------------------------------------------- | -------------------------------------------------------------------------------- |
| `background` / `foreground`                 | Page and primary text. White / near-black in light, Stratos / near-white in dark |
| `muted-foreground`                          | Secondary text: leads, descriptions, labels, metadata, inactive nav              |
| `surface-subtle`                            | Page wells: footer, sidebar, code, a quiet band. Sparingly                       |
| `card`, `popover`                           | Raised and floating surfaces, always with a `material-*`                         |
| `muted`, `secondary`, `accent`              | Quiet fills: hover, selected tab or row, skeletons                               |
| `border` / `border-strong`                  | Hairlines / hover and emphasised borders. Always 1px                             |
| `primary` (+ `-foreground`)                 | Razzmatazz: the one main action, focus ring, the highlighted series              |
| `link`                                      | Pink **text**: links in prose, a highlighted figure. Lifted in dark mode         |
| `info`, `success`, `warning`, `destructive` | Status, each with `-foreground` for text on the solid fill                       |
| `chart-1` … `chart-5` (+ `-foreground`)     | Data series in order: Razzmatazz, then the Network blues                         |
| `brand-*`                                   | Raw CI hex values that never follow the theme (a fixed Stratos band)             |

## Rules

- **One pink per view.** `Button` default variant (pink) for the one primary action; secondary
  actions `outline`, tertiary `ghost`. In dense product UI (toolbars, forms, tables) use
  `variant="contrast"` for the main action and keep pink for the page's hero action or none.
- **Pink text is `text-link`, never `text-primary`** (pink on Stratos is 3.8:1, `link` is ≥ 6:1).
- **Egg Blue (#05C3DE)** is data, status and glow; never text on a light surface (2.1:1). As `info`
  it is the dark-mode colour; light mode uses Resolution Blue.
- **Status needs a second cue.** `text-success` "+12%" with an arrow icon or the word; a `StatusDot`
  with its label. Never colour a value green only because it is good.
- **Thresholds are shared:** warning from 80%, error from 95% (`Gauge` does this).
- **Charts:** single series in `foreground` or `chart-1`; highlight one series in `chart-1` and keep
  the others neutral or in the Network blues. Direct labels beat legends. Bars and swatches are
  square (`rounded-none`). Text on a solid series fill uses `chart-n-foreground`.
- **Dark mode is Stratos, not black.** Surfaces step up in small lightness increments; text is
  near-neutral. Never hard-code dark colours: the tokens switch.
- **No** gradients (except a labelled continuous data scale), glows, glass, gradient text, coloured
  section backgrounds or coloured side rails. A section is set apart by space or one hairline, not
  by a band of colour. The one exception is an inverted band (`dark` class on a section, or
  `bg-brand-stratos text-white` with a reasoned lint disable) used at most once per page.
- CI: no more than three colours in one design (neutrals don't count).
