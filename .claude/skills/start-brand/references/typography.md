# Typography

The Geist family (https://vercel.com/font), on Geist's named scale. Pick a **role**, never a pixel
size: each class sets size, line height, tracking and weight. Arbitrary sizes (`text-[15px]`) fail
the linter.

## Families

| Family      | Class        | Use                                                                   |
| ----------- | ------------ | --------------------------------------------------------------------- |
| Geist       | `font-sans`  | Everything, including numbers (with `tabular-nums`)                   |
| Geist Mono  | `font-mono`  | Code, commands, ids, paths, slugs, keyboard hints. Never a sentence   |
| Geist Serif | `font-serif` | Editorial display ≥ 32px: a pull quote, at most one headline per page |
| Geist Pixel | `font-pixel` | One display moment ≥ 24px: a sub-brand heading, a hero numeral        |

## Roles

- `text-display-{72,64,56,48,40,32,24,20}`: **marketing headings**, weight 450, tracking -0.06em
  (≥40px), -0.04em (24–32px), -0.02em (20px). Hero h1:
  `text-display-40 md:text-display-56 lg:text-display-64`. Section h2:
  `text-display-32 md:text-display-48`. Card titles: `text-display-24`.
- `text-heading-{72…14}`: **app and docs headings**, weight 600, same metrics. Page title in an app:
  `text-heading-24` or `-32`; card or panel title: `text-heading-16`.
- `text-copy-{24,20,18,16,14,13}` (+ `-14-mono`, `-13-mono`): multi-line text. Apps default to
  `copy-14`; marketing body `copy-16`; leads `copy-18`; hero leads `copy-20`.
- `text-label-{20,18,16,14,13,12}` (+ `-14/13/12-mono`): single lines beside icons: menus, nav,
  table cells, metadata. `label-14` is the most common style of all.
- `text-button-{16,14,12}`: custom controls only. Registry buttons size themselves
  (`size="sm" | "default" | "lg" | "xl"`).

Don't pass these classes to registry components that set their own text colour (`Button`, `Badge`,
`TabsTrigger`, `Input`, …): their class merging would drop the colour. The linter flags it.

## Rules

- **Sentence case.** No `uppercase` on headings, labels or eyebrows (the linter rejects uppercase +
  tracking). The only capitals are proper nouns and acronyms.
- **Weights:** 400 copy, 500 labels and emphasis (`font-medium`), 450 marketing headings, 600 app
  headings. Never `font-bold` on display text, never `font-black`/`font-extrabold`.
- **Two text colours:** `text-foreground` and `text-muted-foreground`. A two-tone heading puts the
  second half in muted:
  `Build your company <span className="text-muted-foreground">with people who did it before</span>`.
- **Measure:** prose 60–70 characters (`max-w-[65ch]`, or `Container size="article"` at 680px).
  Headings `max-w-[20ch]`-ish so they break on meaning.
- Headings balance and paragraphs pretty-wrap by default (base styles). Avoid widows by rewriting,
  not with `<br>`.
- **Numbers:** `tabular-nums` wherever numbers are compared or aligned (tables, KPIs, prices,
  counters). Geist Sans, not Mono.
- **Never** gray body text smaller than 13px to make density fit; cut content instead.
- One `h1` per page, levels in order. Visual size and heading level are independent: choose the
  level for the outline, the class for the look.
