'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';

import { EventTile } from '@/components/site/event-tile';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import type { StartEvent } from '@/lib/eventTypes';

/**
 * The past-events archive: the same `EventTile` as the upcoming grid, so the two can't drift
 * apart, revealed eight at a time. Only the "show more" control runs in the browser.
 */

const PAGE_SIZE = 8;

export default function PastEventsList({ events }: { events: StartEvent[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);

  if (events.length === 0) {
    return (
      <Empty data-testid="past-events-empty" className="border py-16">
        <EmptyHeader>
          <EmptyTitle>No past events to show yet</EmptyTitle>
          <EmptyDescription>Recaps appear here once an event has happened.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const remaining = events.length - visible;

  return (
    <div data-testid="past-events" className="flex flex-col items-center gap-10">
      <ul className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {events.slice(0, visible).map((event) => (
          <EventTile key={event.id} event={event} />
        ))}
      </ul>
      {remaining > 0 && (
        <Button
          variant="outline"
          size="xl"
          className="rounded-full"
          onClick={() => setVisible((count) => count + PAGE_SIZE)}
        >
          Show {Math.min(remaining, PAGE_SIZE)} more
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}
