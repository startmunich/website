import Link from 'next/link';
import type * as React from 'react';

import type { MicrositeFooterColumn } from '@/components/blocks/microsite-footer';
import type { MicrositeLink } from '@/components/blocks/microsite-header';
import { Logo } from '@/components/logo';
import { trackClick } from '@/lib/analytics';

/*
 * The START Munich parts of the `microsite-header` / `microsite-footer` blocks,
 * shared by the event microsites (RTSS, START Labs, START Hack): the logo, the
 * way back to startmunich.de, the legal row and the section-nav tracking.
 */

/** The START Munich logo for `MicrositeHeader`, linking to the home page. */
export function MicrositeHomeLogo() {
  return (
    <Link
      href="/"
      aria-label="START Munich home"
      className="flex items-center rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <Logo className="h-7 w-auto text-foreground" title="" />
    </Link>
  );
}

/** The START Munich logo for `MicrositeFooter` (not linked). */
export function MicrositeFooterLogo() {
  return <Logo className="h-8 w-auto text-foreground" />;
}

/**
 * In-page section links, tagged `section_nav_clicked` for PostHog when the
 * microsite has a `page` name.
 */
export function micrositeSections(
  links: { label: string; href: string }[],
  location: 'header' | 'footer',
  page?: string,
): MicrositeLink[] {
  return links.map((link) => ({
    ...link,
    linkProps: page ? trackClick('section_nav_clicked', { page, location }) : undefined,
  }));
}

/**
 * The footer's two columns: the page's sections, then startmunich.de and the
 * legal pages. Those open in a new tab, because the microsites are also
 * embedded in iframes.
 */
export function micrositeFooterColumns(
  sections: { label: string; href: string }[],
  page?: string,
): MicrositeFooterColumn[] {
  return [
    { title: 'On this page', links: micrositeSections(sections, 'footer', page) },
    {
      title: 'START Munich',
      links: [
        { label: 'startmunich.de', href: 'https://www.startmunich.de', external: true },
        { label: 'Legal notice', href: 'https://www.startmunich.de/legal-notice', external: true },
        {
          label: 'Privacy policy',
          href: 'https://www.startmunich.de/privacy-policy',
          external: true,
        },
      ],
    },
  ];
}

/** The footer's bottom row: the copyright line, then any extras (a directions link). */
export function MicrositeLegal({ name, children }: { name: string; children?: React.ReactNode }) {
  return (
    <>
      <span>
        &copy; {new Date().getFullYear()} STARTmunich e.V. · {name}
      </span>
      {children}
    </>
  );
}
