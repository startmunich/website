import Image from 'next/image';

import type { BentoItem } from '@/components/blocks/bento';
import { lastRowSpans } from '@/lib/grid';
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

/**
 * News items from Sanity (`newsItem`) as `bento` cards (pass `columns={3}`):
 * the cover photo on top, then the title and its source with one line.
 * Internal posts stay in the tab; external links open a new one (↗).
 */
export function newsBentoItems(
  items: NewsItem[],
  sizes = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw',
): BentoItem[] {
  // A lone last card spans its row (`last-row-span-*` on the bento); its cover widens to
  // keep the row's height: 8:3 across two columns, 4:1 across three.
  const spans = lastRowSpans(items.length, { base: 1, md: 2, lg: 3 });
  const lastCover = cn(
    spans.md === 2 && 'md:aspect-8/3',
    spans.lg === 3 ? 'lg:aspect-4/1' : spans.md === 2 && 'lg:aspect-4/3',
  );
  return items.map((item, index) => {
    const internalPath = toInternalPath(item.url);
    return {
      id: item.id,
      title: item.title,
      href: internalPath ?? item.url,
      external: !internalPath,
      description: (
        <span className="line-clamp-2">
          {sourceLabel(item.url)}
          {item.description && ` · ${item.description}`}
        </span>
      ),
      // The spacer keeps covers at 4:3 at least (the block's media box only has a
      // min-height); the image fills the box, however tall its row stretches it.
      media: item.imageUrl ? (
        <>
          <div
            aria-hidden="true"
            className={cn('aspect-4/3', index === items.length - 1 && lastCover)}
          />
          <Image
            src={item.imageUrl}
            alt=""
            fill
            unoptimized
            referrerPolicy="no-referrer"
            sizes={sizes}
            className="object-cover"
          />
        </>
      ) : undefined,
    };
  });
}
