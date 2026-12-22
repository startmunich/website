'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import posthog from 'posthog-js';
import type { MouseEvent, ReactNode } from 'react';

import { SiteFooter } from '@/components/blocks/site-footer';
import { SiteHeader } from '@/components/blocks/site-header';
import { Logo, LogoMark } from '@/components/logo';
import { footerColumns, footerMeta, headerActions, mainNav, standaloneRoutes } from '@/lib/site';

/**
 * The registry header renders its own action links, so the "Apply" click is
 * captured here (one listener for the desktop bar and the mobile sheet).
 */
function captureApplyClick(event: MouseEvent<HTMLDivElement>) {
  const link = (event.target as Element).closest('a[href="/apply"]');
  if (!link) return;
  const location = link.closest('[data-slot="site-header"]') ? 'desktop' : 'mobile';
  posthog.capture('nav_apply_clicked', { location });
}

/**
 * Wraps every route in the START Munich UI site header and footer, except
 * standalone microsites (see `standaloneRoutes`) which bring their own chrome.
 * This is the page's only <main>; pages render their sections directly.
 */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const standalone = standaloneRoutes.some((route) => pathname.startsWith(route));

  if (standalone) {
    return <main className="grow">{children}</main>;
  }

  return (
    <>
      <a
        href="#main"
        className="sr-only z-60 rounded-md bg-background px-3 py-2 text-label-14 text-foreground shadow-border focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <div className="contents" onClickCapture={captureApplyClick}>
        <SiteHeader
          logo={
            <Link href="/" aria-label="START Munich home" className="flex items-center rounded-sm">
              <Logo className="h-8 w-auto text-foreground" />
            </Link>
          }
          items={mainNav}
          actions={headerActions}
          navLabel="Main"
        />
      </div>
      <main id="main" className="grow overflow-x-clip">
        {children}
      </main>
      <SiteFooter
        columns={footerColumns}
        meta={footerMeta}
        logo={
          <Link href="/" aria-label="START Munich home" className="rounded-full">
            <LogoMark className="size-7 text-foreground" />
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
