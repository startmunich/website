'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import posthog from 'posthog-js';
import type { MouseEvent, ReactNode } from 'react';

import { SiteFooter } from '@/components/blocks/site-footer';
import { SiteHeader, type SiteHeaderItem } from '@/components/blocks/site-header';
import { Logo, LogoMark } from '@/components/logo';
import type { LinkAttributes } from '@/components/ui/smart-link';
import { footerColumns, footerMeta, headerActions, mainNav, standaloneRoutes } from '@/lib/site';

/**
 * Counts clicks on every "Apply" link in the header (the action and the
 * Community menu entry), on the desktop bar and in the mobile sheet.
 */
function trackApply(event: MouseEvent<HTMLAnchorElement>) {
  const location = event.currentTarget.closest('[data-slot="sheet-content"]')
    ? 'mobile'
    : 'desktop';
  posthog.capture('nav_apply_clicked', { location });
}

function withApplyTracking<T extends { href?: string; linkProps?: LinkAttributes }>(link: T): T {
  return link.href === '/apply'
    ? { ...link, linkProps: { ...link.linkProps, onClick: trackApply } }
    : link;
}

const trackedNav: SiteHeaderItem[] = mainNav.map((item) =>
  item.groups
    ? {
        ...item,
        groups: item.groups.map((group) => ({
          ...group,
          links: group.links.map(withApplyTracking),
        })),
      }
    : withApplyTracking(item),
);

const trackedActions = headerActions.map(withApplyTracking);

/**
 * The route's content inside `<main>` (or the standalone wrapper). Keep this component between
 * that element and `children`:
 * `children` is the route's React Server Components tree, which can still be streaming in when
 * hydration starts (a lazy element). If it suspends as the direct child of a host element,
 * React replays that element, claims its DOM node a second time and throws hydration error #418
 * (#453). A component in between suspends on its own instead.
 */
function RouteContent({ children }: { children: ReactNode }) {
  return children;
}

/**
 * Wraps every route in the START Munich UI site header and footer, except
 * standalone microsites (see `standaloneRoutes`) which bring their own chrome.
 * This is the page's only <main>; pages render their sections directly. Microsites render their
 * own <main> between their header and footer, so the header and footer stay the page's banner
 * and contentinfo landmarks instead of being nested inside the main one.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const standalone = standaloneRoutes.some((route) => pathname.startsWith(route));

  if (standalone) {
    return (
      <div className="grow">
        <RouteContent>{children}</RouteContent>
      </div>
    );
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only z-60 rounded-md bg-background px-3 py-2 text-label-14 text-foreground shadow-border focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader
        logo={
          <Link href="/" aria-label="START Munich home" className="flex items-center rounded-sm">
            <Logo className="h-8 w-auto text-foreground" title="" />
          </Link>
        }
        items={trackedNav}
        actions={trackedActions}
        navLabel="Main"
      />
      <main id="main" className="grow overflow-x-clip">
        <RouteContent>{children}</RouteContent>
      </main>
      <SiteFooter
        columns={footerColumns}
        meta={footerMeta}
        logo={
          <Link href="/" aria-label="START Munich home" className="rounded-full">
            <LogoMark className="size-7 text-foreground" title="" />
          </Link>
        }
        status={
          <span className="text-label-14 text-muted-foreground">
            Munich&apos;s student founder community since 2003
          </span>
        }
        legal={<>© {new Date().getFullYear()} STARTmunich e.V.</>}
      />
    </>
  );
}
