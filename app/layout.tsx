import './globals.css';

import type { Metadata, Viewport } from 'next';

import { SiteChrome } from '@/components/site/site-chrome';
import { ThemeProvider } from '@/components/theme-provider';
import { TooltipProvider } from '@/components/ui/tooltip';
import { fontVariables } from '@/lib/fonts';
import { cn } from '@/lib/utils';

import { geistOutline } from './fonts';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  title: {
    default: 'START Munich',
    template: '%s | START Munich',
  },
  description:
    'START Munich is the largest student-run entrepreneurship community in Munich. We empower the next generation of founders to dare, build, and belong.',
  metadataBase: new URL('https://www.startmunich.de'),
  openGraph: {
    type: 'website',
    url: 'https://www.startmunich.de',
    siteName: 'START Munich',
    title: 'START Munich',
    description:
      'START Munich is the largest student-run entrepreneurship community in Munich. We empower the next generation of founders to dare, build, and belong.',
    images: [
      {
        url: '/START_munich_black-01.png',
        width: 1920,
        height: 1120,
        alt: 'START Munich Logo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "START Munich – Europe's Student Entrepreneurship Community",
    description: 'The largest student-run entrepreneurship community in Munich.',
    images: ['/START_munich_black-01.png'],
  },
  icons: {
    icon: [{ url: '/startIcon.png', type: 'image/png' }],
    apple: '/startIcon.png',
    shortcut: '/startIcon.png',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  keywords: [
    'START Munich',
    'student entrepreneurship',
    'TU Munich',
    'startup community',
    'founders',
    'Munich startups',
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      // Dark is the default look: `dark` is on <html> from the first byte, so visitors
      // without JS (and crawlers) get it too. ThemeProvider (next-themes) then applies
      // the visitor's choice from the header's ModeToggle before paint.
      // Fonts: the Geist family from START Munich UI (`lib/fonts.ts`), plus the
      // static Geist Black cut that `text-outline` needs (see `./fonts.ts`).
      className={cn('dark', fontVariables, geistOutline.variable, 'antialiased')}
    >
      <body className="flex min-h-screen flex-col">
        <ThemeProvider defaultTheme="dark">
          <TooltipProvider>
            <SiteChrome>{children}</SiteChrome>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
