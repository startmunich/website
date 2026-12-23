'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';

import { EventTile } from '@/components/site/event-tile';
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
    <div data-testid="upcoming-events" className="flex flex-col gap-6">
      <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {events.map((event, index) => (
          <EventTile
            key={event.id}
            event={event}
            data-testid="upcoming-event"
            className={cn(!showAll && index >= MOBILE_LIMIT && 'hidden sm:block')}
          />
        ))}
      </ul>

      {!showAll && events.length > MOBILE_LIMIT && (
        <Button
          variant="outline"
          size="xl"
          className="rounded-full sm:hidden"
          onClick={() => setShowAll(true)}
        >
          Show {events.length - MOBILE_LIMIT} more events
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}
