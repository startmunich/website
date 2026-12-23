import Image from 'next/image';

import type { EventListItem } from '@/components/blocks/event-list';
import { EVENT_KIND_LABELS, type StartEvent } from '@/lib/eventTypes';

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
 * One event as an `event-list` item for `variant="compact"`: kind and date, the title, the place
 * (online or the venue), the square Luma cover, and the Luma registration page in a new tab. An
 * event without a registration URL is a plain tile, never `href="#"`.
 */
export function toEventListItem(
  event: StartEvent,
  {
    itemProps,
    sizes = '(max-width: 640px) 112px, (max-width: 1024px) 50vw, 25vw',
  }: { itemProps?: EventListItem['itemProps']; sizes?: string } = {},
): EventListItem {
  return {
    id: event.id,
    title: event.title,
    type: EVENT_KIND_LABELS[event.kind],
    date: formatEventDate(event.startAt, event.timezone),
    place: (event.isOnline ? 'Online' : event.location) || undefined,
    image: event.coverImageUrl ? (
      <Image src={event.coverImageUrl} alt="" fill unoptimized sizes={sizes} />
    ) : undefined,
    link: event.registrationUrl
      ? { label: 'Register', href: event.registrationUrl, external: true }
      : undefined,
    itemProps,
  };
}

/**
 * Moves focus to the `index`-th event of an `event-list` inside `container`, after a "show more"
 * control revealed it, so keyboard and screen reader users continue from the first new event
 * instead of staying behind it (or, when the control unmounts, losing focus to the page). Focuses
 * the event's link, or the item itself for a plain tile.
 */
export function focusEventItem(container: HTMLElement | null, index: number) {
  const item = container?.querySelectorAll<HTMLLIElement>('ul > li')[index];
  if (!item) return;
  const link = item.querySelector<HTMLElement>('a[href]');
  if (link) {
    link.focus();
    return;
  }
  item.tabIndex = -1;
  item.focus();
}
