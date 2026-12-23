import type { Metadata } from 'next';
import Link from 'next/link';

import { MarkField } from '@/components/site/mark-field';
import { buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="relative isolate overflow-hidden">
      <MarkField />
      <div className="page-container flex min-h-[70svh] flex-col items-center justify-center gap-6 py-24 text-center">
        <p className="text-label-14-mono text-muted-foreground">404</p>
        <h1 className="max-w-[16ch] text-display-48 text-balance text-foreground md:text-display-64">
          This page doesn&apos;t exist
        </h1>
        <p className="max-w-[44ch] text-copy-18 text-muted-foreground">
          It may have moved, or the link is wrong. Start from the home page or see what&apos;s
          coming up.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className={cn(buttonVariants({ size: 'lg' }), 'rounded-full')}>
            Back to home
          </Link>
          <Link
            href="/events"
            className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'rounded-full')}
          >
            Upcoming events
          </Link>
        </div>
      </div>
    </section>
  );
}
