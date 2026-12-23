'use client';

import Link from 'next/link';

import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="page-container flex min-h-[70svh] flex-col items-center justify-center gap-6 py-24 text-center">
      <h1 className="max-w-[16ch] text-display-48 text-balance text-foreground md:text-display-64">
        Something went wrong
      </h1>
      <p className="max-w-[44ch] text-copy-18 text-muted-foreground">
        Try again. If it keeps happening, come back in a few minutes.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button size="lg" className="rounded-full" onClick={reset}>
          Try again
        </Button>
        <Link
          href="/"
          className={cn(buttonVariants({ size: 'lg', variant: 'outline' }), 'rounded-full')}
        >
          Back to home
        </Link>
      </div>
    </section>
  );
}
