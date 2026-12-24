import localFont from 'next/font/local';

/**
 * Avenir Next, the site's typeface before START Munich UI. Only loaded here, for the classic look
 * of /newsletter (`.theme-classic` in globals.css); every other route uses Geist.
 */
export const avenir = localFont({
  src: [
    { path: './fonts/AvenirNext-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/AvenirNext-Bold.woff2', weight: '700', style: 'normal' },
    { path: './fonts/AvenirNext-Heavy.woff2', weight: '900', style: 'normal' },
  ],
  variable: '--font-avenir',
  display: 'swap',
});
