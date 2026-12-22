'use client';

import { ArrowLeftIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type MouseEvent, useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

/** The Navigation API (Chromium, Safari 26+); typed loosely because TS's DOM lib may lack it. */
interface NavigationLike {
  currentEntry?: { index: number } | null;
  entries?: () => { url: string | null }[];
}

/**
 * The previous history entry, when it is a page of this site. The Navigation API only lists
 * same-origin entries; without it, a same-origin referrer stands in (full page loads only).
 */
function previousSitePath(): string | undefined {
  const navigation = (window as unknown as { navigation?: NavigationLike }).navigation;
  const index = navigation?.currentEntry?.index;
  if (navigation?.entries && typeof index === 'number') {
    if (index < 1) return undefined;
    const url = navigation.entries()[index - 1]?.url;
    if (!url) return undefined;
    // Guard anyway: an initial `about:blank` entry can be listed too.
    const previous = new URL(url);
    return previous.origin === window.location.origin ? previous.pathname : undefined;
  }
  if (!document.referrer || window.history.length < 2) return undefined;
  const referrer = new URL(document.referrer);
  return referrer.origin === window.location.origin ? referrer.pathname : undefined;
}

/**
 * The back link at the top of every detail page (`/startup-details/[id]`, `/news/[slug]`,
 * `/members/[batch]`, …): an arrow and "Back to <parent>". It is a real link to the parent
 * index, so it works without JavaScript and in a new tab; a plain click goes back in history
 * instead when the visitor came from another page of this site, keeping their scroll position
 * and filters. Then it reads "Back" unless that page is the parent anyway.
 */
export function BackLink({
  href,
  label,
  className,
}: {
  /** The parent index, e.g. `/startups`. */
  href: string;
  /** The parent's name in sentence case, e.g. "startups". */
  label: string;
  className?: string;
}) {
  const router = useRouter();
  const [previous, setPrevious] = useState<string>();

  useEffect(() => {
    setPrevious(previousSitePath());
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (previousSitePath() === undefined) return;
    event.preventDefault();
    router.back();
  };

  const text = previous && previous !== href ? 'Back' : `Back to ${label}`;

  return (
    <Link
      href={href}
      onClick={handleClick}
      data-slot="back-link"
      className={cn(
        'group -my-3 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-sm text-label-14 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
        className,
      )}
    >
      <ArrowLeftIcon
        aria-hidden="true"
        className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
      />
      {text}
    </Link>
  );
}
