import { ArrowRightIcon, ArrowUpRightIcon } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

import type { NewsItem } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * Links to our own pages (a `/news/...` post) stay in the tab; anything else
 * (LinkedIn, Instagram, press) opens a new one. Absolute startmunich.de URLs
 * are made relative so they work on preview deployments too.
 */
function toInternalPath(url: string): string | undefined {
  if (url.startsWith('/')) return url;
  const match = url.match(/^https:\/\/(?:www\.)?startmunich\.de(\/.*)?$/);
  return match ? match[1] || '/' : undefined;
}

/** A portrait news tile linking to a post on our site or out to LinkedIn, Instagram, press. */
export function NewsCard({
  item,
  sizes = '380px',
  className,
}: {
  item: NewsItem;
  sizes?: string;
  className?: string;
}) {
  const internalPath = toInternalPath(item.url);
  const Icon = internalPath ? ArrowRightIcon : ArrowUpRightIcon;
  const tileClassName = cn(
    'group/news relative block aspect-4/5 overflow-hidden rounded-2xl',
    className,
  );

  const content = (
    <>
      {item.imageUrl ? (
        <Image
          src={item.imageUrl}
          alt={item.title}
          fill
          unoptimized
          referrerPolicy="no-referrer"
          sizes={sizes}
          className="object-cover transition-transform duration-500 group-hover/news:scale-105"
        />
      ) : (
        <div className="absolute inset-0 bg-linear-to-br from-primary/30 to-secondary" />
      )}
      <div className="absolute inset-0 bg-linear-to-t from-scrim/75 via-transparent to-transparent" />
      <div className="absolute inset-x-6 bottom-6 flex flex-col gap-1">
        <h3 className="text-xl leading-snug font-bold text-scrim-foreground">{item.title}</h3>
        <p className="text-sm text-scrim-foreground/70">{item.description}</p>
      </div>
      <span className="absolute top-6 right-6 flex size-8 items-center justify-center rounded-full bg-scrim-foreground/20 text-scrim-foreground opacity-0 backdrop-blur-xs transition-opacity group-hover/news:opacity-100">
        <Icon className="size-4" />
      </span>
    </>
  );

  return internalPath ? (
    <Link href={internalPath} className={tileClassName}>
      {content}
    </Link>
  ) : (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className={tileClassName}>
      {content}
    </a>
  );
}
