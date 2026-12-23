# Accessibility (condensed Web Interface Guidelines)

From Vercel's Web Interface Guidelines (github.com/vercel-labs/web-interface-guidelines), adapted to
START Munich UI. WCAG 2.2 AA is the floor.

## Structure

- Landmarks: one `header`, `nav` (with `aria-label` when there are several), `main`, `footer`. A
  skip link to `main` on marketing sites.
- One descriptive `h1`; heading levels in order. Accurate `<title>` per page.
- Links are `<a>`/`<Link>` (navigation); buttons are `<button>`/`Button` (actions). A link styled as
  a button uses `buttonVariants`, not `<Button render={<Link />}>`.
- Semantics before ARIA. Tables are `<table>` with header cells; numeric columns and their headers
  right-aligned.
- `translate="no"` on product names and code where translation would break them.

## Keyboard and focus

- Everything works with the keyboard, in a logical order. Base UI components already follow the
  WAI-ARIA patterns; don't break them with `tabIndex` hacks.
- Visible `focus-visible` ring on every interactive element (the tokens' `ring`); never
  `outline-none` without a replacement. Sticky headers must not hide focused elements
  (`scroll-margin-top` is set on anchored headings).
- Dialogs trap focus and return it on close (the registry's `Dialog`/`Sheet` do).

## Targets and input

- Hit targets ≥ 24px on desktop, ≥ 44px on touch (a 32px button gets padding around it on mobile, or
  use `size="lg"`/`"xl"`).
- Inputs ≥ 16px text on mobile (no iOS zoom). Never disable zoom or paste.
- Every control has a visible label (`Field` + `FieldLabel`); placeholders end with "…" and show an
  example, never replace the label.
- Set `type`, `name`, `autocomplete` and `inputmode`. Errors inline, next to the field, and focus
  the first error on submit. Keep submit enabled until the request starts.
- Enter submits a single-line form; ⌘/Ctrl+Enter a textarea.

## Content

- Colour is never the only signal (status has a word or icon; links in prose are underlined or
  otherwise distinct).
- Icon-only buttons have an `aria-label` naming the action and the target ("Delete event"). Don't
  add `aria-label` to buttons with visible text.
- Images: meaningful `alt`, or `alt=""` when decorative. Charts have a text alternative (a caption
  or a table).
- Live updates (toasts, validation, filter results) announce politely (`aria-live="polite"`;
  `sonner` and `Note` do).
- Design the empty, loading, sparse, dense and error states, and long or missing content (truncate
  in the middle for ids with `MiddleTruncate`).
- Locale-aware dates, numbers and currencies (`Intl.*`), language from settings, not IP.

## Motion and theme

- Honour `prefers-reduced-motion` (base styles do; check custom animation).
- Both themes are first-class: check every screen in light and dark. `color-scheme` and
  `theme-color` follow the theme.

## Performance that users feel

- Images with explicit dimensions; only above-the-fold images are preloaded.
- Fonts come from `lib/fonts.ts` only (preloaded, subset by next/font).
- Large lists virtualise; mutations feel instant (optimistic UI with undo where reversible).
