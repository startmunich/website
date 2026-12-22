import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type * as React from 'react';

import type { NewsItem } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Links to our own pages (a `/news/...` post) stay in the tab; anything else
 * (LinkedIn, Instagram, press) opens a new one. Absolute startmunich.de URLs
 * are made relative so they work on preview deployments too.
 */
export function toInternalPath(url: string): string | undefined {
  if (url.startsWith('/')) return url;
  const match = url.match(/^https:\/\/(?:www\.)?startmunich\.de(\/.*)?$/);
  return match ? match[1] || '/' : undefined;
}

/** Where a news item points, for a short label under its title. */
function sourceLabel(url: string): string {
  if (toInternalPath(url)) return 'START Munich';
  if (/linkedin\.com/.test(url)) return 'LinkedIn';
  if (/instagram\.com/.test(url)) return 'Instagram';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Link';
  }
}

function NewsCard({ item, sizes }: { item: NewsItem; sizes: string }) {
  const internalPath = toInternalPath(item.url);
  const Icon = internalPath ? ArrowRightIcon : ArrowUpRightIcon;
  const className =
    'group flex h-full flex-col border bg-background transition-colors hover:border-border-strong focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

  const body = (
    <>
      <div className="relative aspect-4/3 overflow-hidden border-b bg-surface-subtle">
        {item.imageUrl && (
          <Image
            src={item.imageUrl}
            alt=""
            fill
            unoptimized
            referrerPolicy="no-referrer"
            sizes={sizes}
            className="object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 items-start gap-4 p-6">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="text-label-13 text-muted-foreground">{sourceLabel(item.url)}</p>
          <h3 className="text-display-24 text-foreground">{item.title}</h3>
          {item.description && (
            <p className="line-clamp-2 text-copy-14 text-muted-foreground">{item.description}</p>
          )}
        </div>
        <Icon
          aria-hidden="true"
          className="mt-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground motion-reduce:transition-none"
        />
      </div>
    </>
  );

  return internalPath ? (
    <Link href={internalPath} className={className}>
      {body}
    </Link>
  ) : (
    <a href={item.url} target="_blank" rel="noreferrer" className={className}>
      {body}
    </a>
  );
}

/**
 * News items from Sanity (`newsItem`) as square-cornered hairline cards: the
 * cover photo on top, source, title and one line underneath (the bento
 * pattern, with external links opening in a new tab).
 */
export function NewsGrid({
  items,
  columns = 3,
  className,
  ...props
}: Omit<React.ComponentProps<'ul'>, 'children'> & { items: NewsItem[]; columns?: 2 | 3 }) {
  return (
    <ul
      className={cn(
        'grid grid-cols-1 gap-5 md:grid-cols-2',
        columns === 3 && 'lg:grid-cols-3',
        className,
      )}
      {...props}
    >
      {items.map((item) => (
        <li key={item.id}>
          <NewsCard
            item={item}
            sizes={
              columns === 3 ? '(max-width: 768px) 100vw, 33vw' : '(max-width: 768px) 100vw, 50vw'
            }
          />
        </li>
      ))}
    </ul>
  );
}
