# Identity and intent

## Who START Munich is

A student-run community in Munich for people who want to found companies: events, programmes, a
member network and a path from first idea to startup. Part of the START Network, chapters across
Europe. The attitude is "Dare. Build. Belong.": ambitious, hands-on, welcoming. The interface should
feel like the people: confident, precise, never loud.

## What we borrow from Vercel, and what we don't

We adopt the Geist design language because it is the clearest expression of "confidence through
clarity": a neutral palette, one shared grid, excellent typography, hairlines, real evidence and
restraint. We share the Geist font family (open source, SIL OFL).

We **never** use Vercel's identity: the triangle, the wordmark, its copy, customer logos,
illustrations or anything "confusingly similar". START stays recognisable through:

- the START logo and circular emblem (`<Logo />`, `<LogoMark />` from `components/logo`);
- Razzmatazz `#D0006F` (Munich's CI accent) as the one action colour;
- Stratos `#00002C` as the dark surface (not Vercel's black) and the Network blues for data;
- START's people: photos of members and events, not abstract product mock-ups.

## Logo

- Use the components, never an `<img>` of a downloaded file. They are `currentColor`: Stratos on
  light, white on dark, automatically.
- Minimum width 18px. Clear space equal to the cap height of the "S".
- To show START on its own (favicon, avatar, tight spaces), use the emblem `LogoMark`, never the
  wordmark alone.
- Header: the full logo, 28–32px tall, left. Footer: the emblem.

## Sub-brands

START Global, START Hack, START Summit and START Fellowship are token themes (`theme-global`,
`theme-hack`, `theme-summit`, `theme-fellowship`): wrap a subtree and every component follows. Their
pages use the same grid, type scale and patterns; only the palette changes. A sub-brand may use
Geist Pixel for its section headings (one voice, same family).

## Imagery

- **People first.** Real photos of START events and members, candid, natural light. No stock photos,
  no AI-generated people, no device mock-ups with fake UI.
- Treat photos calmly: full-bleed or in a hairline frame, no blobs, no heavy overlays. A dark
  gradient only to make text over a photo legible.
- Partner and startup logos are monochrome (`currentColor` SVG, or `opacity-70 grayscale` on raster)
  and the same optical height in a row.
- Product UI (analytics, members platform) is shown as real screenshots or rebuilt in real
  components, never as an illustration.
- Illustration, when needed, is monoline (1–1.5px strokes in `foreground`/`muted-foreground`) with
  at most one accent colour.
- Every image has dimensions (no layout shift) and alt text that says what it shows; decorative ones
  get `alt=""`.
