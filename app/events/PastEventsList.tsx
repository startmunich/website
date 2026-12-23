'use client';

import { ChevronDownIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { EventList } from '@/components/blocks/event-list';
import { focusEventItem, toEventListItem } from '@/components/site/event-items';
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
  const listRef = useRef<HTMLDivElement>(null);
  // Index of the first event the last "show more" revealed, focused once it has rendered.
  const focusIndex = useRef<number | null>(null);

  useEffect(() => {
    if (focusIndex.current === null) return;
    focusEventItem(listRef.current, focusIndex.current);
    focusIndex.current = null;
  }, [visible]);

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
    <div ref={listRef} className="flex flex-col items-center gap-10">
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
          onClick={() => {
            focusIndex.current = visible;
            setVisible(visible + PAGE_SIZE);
          }}
        >
          Show {Math.min(remaining, PAGE_SIZE)} more
          <ChevronDownIcon data-icon="inline-end" />
        </Button>
      )}
    </div>
  );
}
