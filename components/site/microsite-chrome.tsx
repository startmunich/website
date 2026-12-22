import Link from 'next/link';
import type * as React from 'react';

import { Logo } from '@/components/logo';
import { Container } from '@/components/ui/section';
import { trackClick } from '@/lib/analytics';
import { cn } from '@/lib/utils';

export type MicrositeLink = { label: string; href: string };

const START_LINKS: MicrositeLink[] = [
  { label: 'startmunich.de', href: 'https://www.startmunich.de' },
  { label: 'Legal notice', href: 'https://www.startmunich.de/legal-notice' },
  { label: 'Privacy policy', href: 'https://www.startmunich.de/privacy-policy' },
];

const navLinkClass =
  'inline-flex h-8 items-center rounded-md px-2 text-label-14 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

/** Optional PostHog tag for in-page section links (`section_nav_clicked`). */
function navTracking(page: string | undefined, location: 'header' | 'footer') {
  return page ? trackClick('section_nav_clicked', { page, location }) : {};
}

/**
 * The sticky top bar of a standalone event microsite (RTSS, START Labs, START
 * Hack): the START Munich logo, the sub-brand's name, its section anchors and
 * the one action. It inherits colours from the surrounding `.theme-*` scope.
 */
export function MicrositeHeader({
  id = 'top',
  name,
  shortName,
  nameHref = '#top',
  homeHref = '/',
  links,
  action,
  skipTo,
  trackPage,
  className,
}: {
  id?: string;
  /** The sub-brand, e.g. "Road to START Summit". */
  name: string;
  /** Shown instead of `name` on phones, e.g. "RTSS". */
  shortName?: string;
  nameHref?: string;
  /** Where the START Munich logo leads. */
  homeHref?: string;
  /** In-page anchors; shown from `md` up (the footer repeats them on phones). */
  links: MicrositeLink[];
  /** The bar's single action, e.g. the tickets link. */
  action?: React.ReactNode;
  /** Target of the skip link, e.g. `#about`. */
  skipTo: string;
  trackPage?: string;
  className?: string;
}) {
  return (
    <header
      id={id}
      className={cn(
        'sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md supports-backdrop-filter:bg-background/70',
        className,
      )}
    >
      <a
        href={skipTo}
        className="sr-only z-50 rounded-md bg-background px-3 py-2 text-label-14 text-foreground shadow-border focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Container className="flex h-16 items-center gap-4">
        <Link
          href={homeHref}
          aria-label="START Munich home"
          className="flex shrink-0 items-center rounded-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <Logo className="h-7 w-auto text-foreground" />
        </Link>
        <span aria-hidden="true" className="h-6 w-px shrink-0 bg-border" />
        <a
          href={nameHref}
          className="min-w-0 truncate rounded-sm text-label-14 font-medium text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {shortName ? (
            <>
              <span className="sm:hidden">{shortName}</span>
              <span className="hidden sm:inline">{name}</span>
            </>
          ) : (
            name
          )}
        </a>
        <nav aria-label={`${name} sections`} className="ml-auto hidden items-center lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={navLinkClass}
              {...navTracking(trackPage, 'header')}
            >
              {link.label}
            </a>
          ))}
        </nav>
        {action && <div className="ml-auto flex shrink-0 items-center lg:ml-2">{action}</div>}
      </Container>
    </header>
  );
}

/**
 * The quiet footer of a standalone event microsite: the sub-brand's sections,
 * the way back to startmunich.de and the legal pages. Links to the main site
 * open in a new tab, because the microsites are also embedded in iframes.
 */
export function MicrositeFooter({
  name,
  description,
  links,
  meta,
  trackPage,
  className,
}: {
  name: string;
  /** One line about the event, under its name. */
  description?: React.ReactNode;
  links: MicrositeLink[];
  /** Extra items for the bottom row, e.g. a directions link. */
  meta?: React.ReactNode;
  trackPage?: string;
  className?: string;
}) {
  return (
    <footer className={cn('border-t bg-background', className)}>
      <Container className="grid-page gap-y-10 py-16">
        <div className="col-span-full flex flex-col gap-4 md:col-span-6 lg:col-span-5">
          <Logo className="h-8 w-auto self-start text-foreground" />
          <p className="text-label-16 font-medium text-foreground">{name}</p>
          {description && (
            <p className="max-w-[45ch] text-copy-14 text-muted-foreground">{description}</p>
          )}
        </div>
        <nav
          aria-label={`${name} footer`}
          className="col-span-full grid grid-cols-2 gap-8 md:col-span-6 lg:col-span-5 lg:col-start-8"
        >
          <div className="flex flex-col gap-3">
            <p className="text-label-13 text-muted-foreground">On this page</p>
            <ul className="flex flex-col gap-1">
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="-mx-2 inline-flex min-h-8 items-center rounded-md px-2 text-label-14 text-foreground transition-colors hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    {...navTracking(trackPage, 'footer')}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label-13 text-muted-foreground">START Munich</p>
            <ul className="flex flex-col gap-1">
              {START_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="-mx-2 inline-flex min-h-8 items-center rounded-md px-2 text-label-14 text-foreground transition-colors hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                  >
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="col-span-full flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-6 text-label-13 text-muted-foreground">
          <span>
            &copy; {new Date().getFullYear()} STARTmunich e.V. · {name}
          </span>
          {meta}
        </div>
      </Container>
    </footer>
  );
}
