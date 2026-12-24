import { MenuIcon } from 'lucide-react';
import Link from 'next/link';

import { Logo } from '@/components/logo';
import { InstagramIcon, LinkedInIcon } from '@/components/site/brand-icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { siteLinks } from '@/lib/site';
import { cn } from '@/lib/utils';

import { avenir } from './fonts';

/*
 * The site header and footer as they looked before START Munich UI, for /newsletter only. The
 * links are a short, flat list; the main site's navigation stays in lib/site.ts.
 */

const nav = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: '/about-us' },
  { label: 'Our startups', href: '/startups' },
  { label: 'Events', href: '/events' },
  { label: 'Partners', href: '/partners' },
];

const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
const action = cn(
  buttonVariants({ variant: 'contrast' }),
  'h-9 px-4 font-bold uppercase hover:bg-primary hover:text-primary-foreground max-lg:h-13 max-lg:flex-1 max-lg:text-base',
);
const footerLink = 'text-sm font-bold uppercase transition-colors hover:text-link';

function HomeLogo() {
  return (
    <Link href="/" aria-label="START Munich home" className="shrink-0 hover:opacity-80">
      <Logo className="h-12 w-auto text-foreground" title="" />
    </Link>
  );
}

function Actions() {
  return (
    <>
      <Link href="/apply" className={action}>
        Apply now
      </Link>
      <a href={siteLinks.jobs} target="_blank" rel="noopener noreferrer" className={action}>
        Jobs
      </a>
    </>
  );
}

export function ClassicHeader() {
  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md">
      <div className={cn(container, 'flex h-20 items-center justify-between gap-6')}>
        <HomeLogo />
        <nav aria-label="Main" className="hidden gap-8 lg:flex">
          {nav.map((link) => (
            <Link key={link.href} href={link.href} prefetch={false} className={footerLink}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-1.5 lg:flex">
          <Actions />
        </div>
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" className="size-11 lg:hidden" />}>
            <MenuIcon className="size-6" />
            <span className="sr-only">Open menu</span>
          </SheetTrigger>
          <SheetContent
            side="right"
            className={cn(
              'dark theme-classic gap-0 border-none bg-background font-sans text-foreground data-[side=right]:w-full data-[side=right]:sm:max-w-full [&>[data-slot=sheet-close]]:top-4 [&>[data-slot=sheet-close]]:right-4 [&>[data-slot=sheet-close]]:size-11 [&>[data-slot=sheet-close]_svg]:size-6',
              avenir.variable,
            )}
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <div className="flex h-20 shrink-0 items-center border-b px-4 sm:px-6">
              <HomeLogo />
            </div>
            <nav aria-label="Main" className="flex grow flex-col overflow-y-auto px-4 py-6 sm:px-6">
              {nav.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  className="border-b py-4 text-lg font-bold uppercase hover:text-link"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-10 flex gap-2">
                <Actions />
              </div>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

const socials = [
  { label: 'LinkedIn', href: siteLinks.linkedin, Icon: LinkedInIcon },
  { label: 'Instagram', href: siteLinks.instagram, Icon: InstagramIcon },
];

export function ClassicFooter() {
  return (
    <footer className="bg-background">
      <div
        className={cn(
          container,
          'flex flex-col items-center justify-between gap-6 pt-10 pb-6 md:flex-row',
        )}
      >
        <a href={siteLinks.donate} target="_blank" rel="noopener noreferrer" className={footerLink}>
          Donate
        </a>
        <nav aria-label="Legal" className="flex items-center gap-6 md:gap-8">
          <Link href="/legal-notice" className={footerLink}>
            Legal notice
          </Link>
          <Link href="/privacy-policy" className={footerLink}>
            Privacy policy
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          {socials.map(({ label, href, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              className="p-1.5 transition-colors hover:text-link"
            >
              <Icon className="size-6" />
            </a>
          ))}
        </div>
      </div>
      <div className={container}>
        <div className="flex flex-col items-center justify-between gap-2 border-t py-5 text-sm text-muted-foreground sm:flex-row">
          <span>© {new Date().getFullYear()} START Munich. All rights reserved.</span>
          <span>
            Hosted by{' '}
            <a
              href={siteLinks.hetzner}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              Hetzner
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
