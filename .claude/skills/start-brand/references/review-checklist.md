# Review checklist: run before you finish any UI work

Go through every line. Fix what fails, then say in your summary which checks you ran and how
(screenshots, lint, keyboard). If you could not check something (e.g. no browser), say so.

## Mechanical

- [ ] `pnpm lint:check` (START guardrails) and the type check pass with no new disables. Every
      `eslint-disable` has a reason.
- [ ] No palette colours, hex, arbitrary text sizes or radii, `transition-all`, uppercase eyebrows,
      `font-black`, gradient text (the linter catches these; don't work around it).
- [ ] New UI uses registry components and blocks; nothing in `components/ui` or `components/blocks`
      was hand-edited.

## Looks (screenshots at 1440 and 390, light and dark)

- [ ] **Squint test:** blur your eyes; the one main claim or action still wins.
- [ ] **Text-mask test:** with the words unreadable, the hierarchy still reads from size, weight and
      space alone.
- [ ] At most **one pink** action or highlight in each viewport.
- [ ] Headings are sentence case, use `text-display-*` (marketing) or `text-heading-*` (apps), and
      break sensibly; leads are `text-muted-foreground`.
- [ ] Sections are separated by space or a hairline, not by coloured bands, and follow the
      120/96/64px rhythm. Content sits on the 1400px grid.
- [ ] Peers are in a ruled grid, not a grid of cards. No nested cards, no icon tiles.
- [ ] Dark mode is Stratos with readable text; nothing is invisible or glows.
- [ ] Mobile 390px: nothing overflows horizontally, targets are ≥ 44px, the hero's headline, lead
      and primary action are all visible.

## Words

- [ ] Specific verb + object on every button; no "Submit", "Click here", "Learn more" alone.
- [ ] No banned words (`voice.md`), exclamation marks, rhetorical questions or em dashes.
- [ ] Numbers have units and context; numbers in tables and KPIs use `tabular-nums`.
- [ ] Errors say how to recover; toasts are "{Noun} {past participle}".

## Behaviour and access

- [ ] Keyboard only: you can reach and operate everything; the focus ring is visible.
- [ ] Every image has alt text; every icon-only button an `aria-label`.
- [ ] Loading, empty and error states exist and look intentional.
- [ ] Reduced motion: nothing essential depends on animation.
- [ ] The theme switcher appears at most once (footer, mobile menu or settings).
