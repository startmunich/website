import localFont from 'next/font/local';

/**
 * Geist Black as a static (non-variable) cut, used only by the `text-outline`
 * utility in `globals.css`.
 *
 * The page fonts come from the design system (`fontVariables` in
 * `@/lib/fonts`), and Geist there is the variable font. Variable fonts keep
 * overlapping contours, which `-webkit-text-stroke` draws as stray lines inside
 * the hollow headline letters ("BELONG.", "START MUNICH"). The static Black cut
 * from the same `geist` package has the overlaps removed. Outlined text only ever
 * appears inside `font-black` headings, so this single weight is enough.
 */
export const geistOutline = localFont({
  src: '../node_modules/geist/dist/fonts/geist-sans/Geist-Black.woff2',
  weight: '900',
  style: 'normal',
  variable: '--font-geist-outline',
  display: 'swap',
});
