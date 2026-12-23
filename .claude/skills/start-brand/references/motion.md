# Motion

**Default to stillness.** Add motion only when it explains a state change, keeps continuity or
confirms an action.

- **Controls:** `transition` or `transition-colors` (150ms ease-in-out). Never `transition-all` (the
  linter rejects it).
- **Popovers and menus:** 200ms; **overlays:** 300ms; both on `ease-swift` (a slight overshoot),
  entering from 96% scale (`animate-scale-in`). The registry components already do this; don't
  re-animate them.
- **Animate transform and opacity only.** Set `transform-origin` where the motion starts (a menu
  grows from its trigger).
- **Interruptible**: CSS transitions over keyframes for anything the user can reverse.
- **Reduced motion:** the base styles stop every animation under `prefers-reduced-motion`; add
  `motion-reduce:` fallbacks where a layout depends on motion (a marquee becomes a scrollable row).
- **High-frequency actions don't animate** (typing, toggling a filter you use a hundred times).
- **Loading:** show a spinner or skeleton only after 150–300ms and keep it at least 300–500ms;
  skeletons mirror the final layout. Buttons keep their label while loading.
- **Never:** scroll-reveal on every section, parallax, bouncing, typing cursors, hover-moving
  images, cinematic page transitions, autoplaying loops longer than 5 seconds without a pause
  control, marquees on desktop (a logo row may scroll on phones only).
