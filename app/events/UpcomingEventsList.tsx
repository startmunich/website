'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { EventList } from '@/components/blocks/event-list';
import { focusEventItem, toEventListItem } from '@/components/site/event-items';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import type { StartEvent } from '@/lib/eventTypes';
import { cn } from '@/lib/utils';

/**
 * The upcoming-events grid. The page fetches on the server (see `./page`); only the mobile
 * "show all" toggle runs in the browser.
 */

const MOBILE_LIMIT = 3;

export default function UpcomingEventsList({ events }: { events: StartEvent[] }) {
  const [showAll, setShowAll] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  // Set by the "show more" button: it unmounts on click, so focus moves to the first revealed event.
  const focusRevealed = useRef(false);

  useEffect(() => {
    if (!showAll || !focusRevealed.current) return;
    focusRevealed.current = false;
    focusEventItem(listRef.current, MOBILE_LIMIT);
  }, [showAll]);

  if (events.length === 0) {
    return (
      <Empty data-testid="upcoming-events-empty" className="border py-16">
        <EmptyHeader>
          <EmptyTitle>Nothing on the calendar right now</EmptyTitle>
          <EmptyDescription>
            New events are added every few weeks, so check back soon.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <div ref={listRef} data-testid="upcoming-events" className="flex flex-col gap-6">
      <EventList
        variant="compact"
        filters={false}
        search={false}
        events={events.map((event, index) =>
          toEventListItem(event, {
            itemProps: {
              'data-testid': 'upcoming-event',
              className: cn(!showAll && index >= MOBILE_LIMIT && 'hidden sm:block'),
            },
          }),
        )}
      />

      {!showAll && events.length > MOBILE_LIMIT && (
        <Button
          variant="outline"
          size="xl"
          className="rounded-full sm:hidden"
          onClick={() => {
            focusRevealed.current = true;
            setShowAll(true);
          }}
        >
          Show {events.length - MOBILE_LIMIT} more events
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}
