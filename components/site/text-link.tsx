import { ArrowUpRightIcon, ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import type * as React from 'react';

import { cn } from '@/lib/utils';

const textLinkClass =
  'inline-flex items-center gap-0.5 rounded-sm text-label-14 font-medium text-foreground underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

/**
 * A quiet text link with a chevron ("See all startups ›"), or an arrow for
 * external links. The site's tertiary action, under a section or a card.
 */
export function TextLink({
  href,
  external,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<'a'>, 'href'> & { href: string; external?: boolean }) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={cn(textLinkClass, className)}
        {...props}
      >
        {children}
        <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
      </a>
    );
  }
  return (
    <Link href={href} className={cn(textLinkClass, className)} {...props}>
      {children}
      <ChevronRightIcon aria-hidden="true" className="size-3.5" />
    </Link>
  );
}
