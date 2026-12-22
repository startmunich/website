import { Bento } from '@/components/blocks/bento';
import { Photo } from '@/components/site/photo';

import { internalEvents } from './data';

/**
 * The recurring formats inside the community, each with one real photo. The
 * Monthly, which every active member attends, gets the wide cell.
 */
export function InternalEvents() {
  return (
    <Bento
      columns={3}
      items={internalEvents.map((event, index) => ({
        title: event.title,
        description:
          event.frequency && !event.title.includes(event.frequency)
            ? `${event.frequency}. ${event.description}`
            : event.description,
        wide: index === 0,
        media: (
          <Photo
            src={event.images[0]}
            alt={`${event.title} at START Munich`}
            sizes={
              index === 0 ? '(max-width: 768px) 100vw, 66vw' : '(max-width: 768px) 100vw, 33vw'
            }
            framed={false}
            className="absolute inset-0"
          />
        ),
      }))}
    />
  );
}
