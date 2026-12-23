'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';

import { EventList } from '@/components/blocks/event-list';
import { toEventListItem } from '@/components/site/event-items';
import { Button } from '@/components/ui/button';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';
import type { StartEvent } from '@/lib/eventTypes';

/**
 * The past-events archive: the same compact `EventList` as the upcoming grid, so the two can't drift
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
    <div className="flex flex-col items-center gap-10">
      <EventList
        data-testid="past-events"
        variant="compact"
        filters={false}
        search={false}
        className="w-full"
        events={events.slice(0, visible).map((event) => toEventListItem(event))}
      />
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
