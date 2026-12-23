import Image from 'next/image';

import type { BentoItem } from '@/components/blocks/bento';
import type { NewsItem } from '@/lib/types';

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
 * News items from Sanity (`newsItem`) as `bento` cards
 * (`<Bento columns={3} mediaAspect="4/3" fillLastRow>`):
 * the cover photo on top, then the title and its source with one line.
 * Internal posts stay in the tab; external links open a new one (↗).
 */
export function newsBentoItems(
  items: NewsItem[],
  sizes = '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw',
): BentoItem[] {
  return items.map((item) => {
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
      // The bento's `mediaAspect` sizes the box (wider on a card that fills the last row).
      media: item.imageUrl ? (
        <Image
          src={item.imageUrl}
          alt=""
          fill
          unoptimized
          referrerPolicy="no-referrer"
          sizes={sizes}
          className="object-cover"
        />
      ) : undefined,
    };
  });
}
