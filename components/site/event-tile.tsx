import { ArrowUpRightIcon, CalendarIcon } from 'lucide-react';
import Image from 'next/image';
import type * as React from 'react';

import { Badge } from '@/components/ui/badge';
import { EVENT_KIND_LABELS, type StartEvent } from '@/lib/eventTypes';
import { cn } from '@/lib/utils';

/** "4 Mar 2026", or an empty string for an unparseable date. */
export function formatEventDate(startAt: string, timeZone?: string | null): string {
  const date = new Date(startAt);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: timeZone ?? 'Europe/Berlin',
  });
}

/**
 * One event as a square-cornered hairline card, the same family as the news
 * cards: the Luma cover on top (covers are square), then kind and date, the
 * title and the place. Below sm the cover becomes a thumbnail beside the text,
 * as tall as the card. With a registration URL the whole card links out in a
 * new tab; without one it is a plain card, never `href="#"`.
 *
 * Every card in a grid has the same height at every width: the meta row never
 * wraps, the title is clamped to two lines and the place to one (both keep
 * their height when short or missing; the full text is in `title`).
 */
export function EventTile({
  event,
  sizes = '(max-width: 640px) 112px, (max-width: 1024px) 50vw, 25vw',
  className,
  ...props
}: Omit<React.ComponentProps<'li'>, 'children'> & { event: StartEvent; sizes?: string }) {
  const date = formatEventDate(event.startAt, event.timezone);
  const place = event.isOnline ? 'Online' : event.location;
  const body = (
    <>
      <div className="relative w-28 shrink-0 overflow-hidden border-r bg-surface-subtle sm:aspect-square sm:w-auto sm:border-r-0 sm:border-b">
        {event.coverImageUrl ? (
          <Image
            src={event.coverImageUrl}
            alt=""
            fill
            unoptimized
            sizes={sizes}
            className="object-cover"
          />
        ) : (
          <CalendarIcon
            aria-hidden="true"
            className="absolute top-1/2 left-1/2 size-6 -translate-1/2 text-muted-foreground"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-start gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <Badge variant="secondary" className="shrink-0">
              {EVENT_KIND_LABELS[event.kind]}
            </Badge>
            {date && (
              <time
                dateTime={event.startAt}
                className="truncate text-label-13 text-muted-foreground tabular-nums"
              >
                {date}
              </time>
            )}
          </div>
          <h3
            title={event.title}
            className="line-clamp-2 min-h-[2lh] text-heading-16 text-foreground sm:text-heading-20"
          >
            {event.title}
          </h3>
          <p title={place || undefined} className="truncate text-copy-14 text-muted-foreground">
            {/* Reserve the line when there is no place, so the card keeps its height. */}
            {place || '\u00a0'}
          </p>
        </div>
        {event.registrationUrl && (
          <ArrowUpRightIcon
            aria-hidden="true"
            className="mt-auto size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground motion-reduce:transition-none"
          />
        )}
      </div>
    </>
  );

  const cardClass =
    'group flex h-full flex-row border bg-background sm:flex-col transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none';

  return (
    <li className={cn('min-w-0', className)} {...props}>
      {event.registrationUrl ? (
        <a
          href={event.registrationUrl}
          target="_blank"
          rel="noreferrer"
          className={cn(cardClass, 'hover:border-border-strong')}
        >
          {body}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ) : (
        <div className={cardClass}>{body}</div>
      )}
    </li>
  );
}
