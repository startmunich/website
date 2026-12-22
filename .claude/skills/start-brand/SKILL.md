---
name: start-brand
description: START Munich brand judgment for any interface: identity and intent, voice and copy, colour, typography, layout, materials, motion, imagery, page patterns, accessibility and the review checklist to run before finishing. Use whenever you design, write copy for, build or review a page, screen, section or component in a START Munich app or site (any startmunich/* repo), together with the start-ui skill for the technical rules.
metadata:
  version: 1.0.0
---

# START Munich brand

START Munich is Munich's student founder community: students who dare to start, build companies and
belong to a network of founders across Europe. The interface language is borrowed from Vercel's
Geist system (restraint, type discipline, hairlines, quiet motion) and made START's by its own logo,
the Razzmatazz pink, the Stratos navy, the Network blues and its people.

**The target is judgment, not decoration.** Every screen has one dominant idea, made from type
scale, proportion and placement; everything else stays quiet.

This skill is the _what_ and _why_. The `start-ui` skill (`.claude/skills/start-ui/SKILL.md`) is the
_how_: tokens, components, Base UI, the linter. Read both before writing UI. Where they disagree,
`start-ui` and the linter win; tell the user so `startmunich/ui` can be fixed.

## The ten rules

1. **Neutrals carry the interface.** Colour only when it means something, always with a second cue
   (a word, an icon, a position).
2. **One pink per view.** Razzmatazz (`primary`) marks the single most important action or the one
   highlighted series. Every other action is `outline`, `ghost`, `secondary` or, in dense apps,
   `contrast` (black/white).
3. **Hierarchy from type first**: size, weight (`text-display-*` 450 on marketing pages,
   `text-heading-*` 600 in apps) and `text-muted-foreground`. Then spacing and alignment. Borders,
   fills and cards last.
4. **Sentence case everywhere**: headings, buttons, tabs, badges, menus, in English and German.
   Never tracked capitals, never all-caps headlines.
5. **Hairlines, not boxes.** Peers sit in a ruled grid (`grid-ruled`) or are divided by 1px lines. A
   card is earned by interaction or real grouping. Never nest cards.
6. **One grid.** 1400px content, 24px margins, 12/6/4 columns, sections 120/96/64px apart
   (`Section`, `page-container`, `grid-page`).
7. **Evidence over adjectives.** Real numbers with units and periods, real photos of real events,
   real partner logos. No hype words (list in `references/voice.md`).
8. **Default to stillness.** Motion explains a change, keeps continuity or confirms an action.
   150–300ms, transform and opacity only, never `transition-all`, always reduced-motion safe.
9. **Built from patterns.** Pages are assembled from the registry's blocks and primitives
   (`references/patterns.md`), not free-styled.
10. **Accessible by default.** AA contrast (the tokens pass; don't fight them), keyboard, focus,
    landmarks, alt text, 44px touch targets (`references/accessibility.md`).

## Before you start

- Which surface is it? **Marketing** (website, event microsites: `text-display-*`, pill CTAs
  `size="xl"` + `rounded-full`, generous sections) or **product** (analytics, members platform:
  `text-heading-*`, `text-copy-14`, dense, `contrast` buttons for toolbar actions)?
- What is the one claim or action this view exists for? Write it down. It gets the biggest type or
  the pink button. Nothing else does.
- Which block or primitive already does this? Check `references/patterns.md` and
  `pnpm dlx shadcn@latest search startmunich/ui -q <query>` before building anything.

## Reference files (read the one you need)

| File                             | Read it when                                                                 |
| -------------------------------- | ---------------------------------------------------------------------------- |
| `references/identity.md`         | You need the brand's intent, the Vercel relationship, logo and imagery rules |
| `references/voice.md`            | You write or edit any text: headings, buttons, errors, toasts, empty states  |
| `references/colour.md`           | You choose a colour, a button variant, a chart palette or a status colour    |
| `references/typography.md`       | You set any text: which role, family, weight, case, numbers                  |
| `references/layout.md`           | You lay out a page or section: grid, rhythm, materials, radius               |
| `references/motion.md`           | Anything moves                                                               |
| `references/patterns.md`         | You build a page or section: the block catalogue with when (not) to use      |
| `references/accessibility.md`    | Always, before you finish (condensed Web Interface Guidelines)               |
| `references/review-checklist.md` | **Always, last.** Run it and fix what fails before you say you are done      |

The docs site renders all of this with live examples at https://ui.startmunich.de/brand and as
Markdown at `/brand.md`; `/llms.txt` lists every item.

## Hard rejects (rewrite so you don't need them)

All-caps or tracked eyebrows and kickers · more than one pink action · gradient text, glows, glass,
blobs, decorative gradients or grid wallpaper · a card around every section or nested cards · icon
tiles above every feature · centred hero followed by a card grid · repeated metric boxes with icons
· badges for ordinary metadata · rounded chart bars · tiny grey prose to make density fit · hype
words, exclamation marks, rhetorical questions, em dashes · scroll-reveal on every section,
parallax, bouncing, marquees on desktop · a theme switcher anywhere but the footer, mobile menu or
settings · Vercel's triangle, wordmark, copy or illustrations.
