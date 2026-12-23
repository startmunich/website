# Layout, materials and radius

## The grid

- **Page column:** 1400px of content with 24px margins (`page-container`, or `Container`). Articles
  and forms use a 680px column (`Container size="article"`).
- **Columns:** 12 on desktop, 6 from 768px, 4 on phones, 24px gutters (`grid-page`). Prose takes 6–7
  desktop columns; tables, charts and media may take all 12.
- **Hero:** two columns: the headline in columns 1–7, lead + actions in 8–12 (`hero-split`). Centre
  only a short headline with nothing beside it (`hero-centered`). Headline, lead and the primary
  action are visible at 1440×900 **and** 390×844.
- **Header** 64px (`h-header`), solid background, a 1px hairline (shadow) at the bottom; logo left,
  at most five nav items, actions right. **Footer** quiet, on `surface-subtle`.
- `GridGuides` may draw the columns behind a hero or one feature band: structure made visible, at
  most once per page, never as wallpaper. Behind a hero it keeps its corner crosses (`crosses`, on
  in both hero blocks); drop them only for a dense or secondary hero.

## Rhythm

- Sections: 120px vertical padding on desktop, 96px on tablets, 64px on phones (`Section` or
  `section-y`). Separate sections with space or one hairline (`Section divider`), never with
  alternating background colours.
- Inside a section use four to six distances, each at least 1.5× the one below: within a group
  8–16px, between groups 24–32px, heading to content 48–64px.
- Space above a heading is at least twice the space below it.
- **The parent owns the gap** (`flex`/`grid` + `gap-*`); children don't add margins.
- `min-w-0` on flex and grid children that hold text; tables and code scroll inside their own
  container at 390px.

## Surfaces

- A surface (card, border, fill) is earned by interaction, selection, a warning or real grouping.
  Peer features go in a **ruled grid** (`grid-ruled` + `grid-cols-*`): cells divided by hairlines,
  no card around each. Give the most important item more width.
- Never a card around every section, never nested cards, never an icon tile above every item.

## Materials

Pick by height; never write a custom `shadow-[…]`:

| Class                                   | Radius    | Use                                              |
| --------------------------------------- | --------- | ------------------------------------------------ |
| `material-base` / `shadow-border`       | md (6px)  | Everyday surfaces, a hairline drawn as a shadow  |
| `material-small`                        | md        | Clickable cards, sticky bars                     |
| `material-medium`, `material-large`     | xl (11px) | Feature panels, product mock-ups; one large/view |
| `material-tooltip`                      | md        | Tooltips                                         |
| `material-menu`                         | xl        | Menus, popovers, comboboxes                      |
| `material-modal`, `material-fullscreen` | xl / 2xl  | Dialogs, sheets, full-screen overlays            |

## Radius

`--radius` is 0.5rem: `rounded-md` (6px) for controls, `rounded-lg` (8px) for surfaces, `rounded-xl`
(11px) for menus and modals, `rounded-2xl` for fullscreen. `rounded-full` only for marketing pill
actions, avatars, dots and the theme switcher. Nested radii are concentric (child ≤ parent). Data
has no radius: chart bars and swatches are square. Bento and editorial cards may be square-cornered
hairline boxes.
