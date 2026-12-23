import {
  type CalendarMarker,
  EVENT_KIND_COLORS,
  fullMonthLabel,
  groupMarkersByMonth,
  monthLabels,
} from '@/lib/eventCalendar';
import { EVENT_KIND_LABELS, type EventKind } from '@/lib/eventTypes';
import { cn } from '@/lib/utils';

/** The kinds present in this year's markers, for the legend. Nothing phantom. */
function legendFor(markers: CalendarMarker[]) {
  return (Object.entries(EVENT_KIND_COLORS) as Array<[EventKind, string]>).filter(([, color]) =>
    markers.some((marker) => marker.color === color),
  );
}

/**
 * The last month block stretches over the empty cells of its row, so the ruled grid never shows a
 * bare gap (2 columns from sm, 4 from lg).
 */
const LG_REST = ['', 'lg:col-span-4', 'lg:col-span-3', 'lg:col-span-2'] as const;
function fillRow(index: number, count: number) {
  if (index !== count - 1) return undefined;
  return cn(count % 2 === 1 && 'sm:col-span-2', LG_REST[count % 4]);
}

function Dot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('block size-2 shrink-0 rounded-full bg-(--marker)', className)}
      // The colour follows the event's kind, so it is passed in as a variable.
      style={{ '--marker': color } as React.CSSProperties}
    />
  );
}

/**
 * The year at a glance: from md, a ruled 12-month strip with every event dotted onto it at its real
 * date (hover or focus a dot for its name); underneath, on every size, the events listed month by
 * month. Server-rendered; hover is CSS only.
 */
export function EventTimeline({ markers }: { markers: CalendarMarker[] }) {
  const months = monthLabels();
  const monthGroups = groupMarkersByMonth(markers);
  const legend = legendFor(markers);

  return (
    <div className="flex flex-col gap-6">
      {legend.length > 1 && (
        <ul className="flex flex-wrap gap-x-6 gap-y-2" aria-label="Event types">
          {legend.map(([kind, color]) => (
            <li key={kind} className="flex items-center gap-2 text-label-13 text-muted-foreground">
              <Dot color={color} />
              {EVENT_KIND_LABELS[kind]}
            </li>
          ))}
        </ul>
      )}

      <div className="hidden border md:block" data-testid="events-calendar">
        <div className="grid grid-cols-12 border-b">
          {months.map((month, index) => (
            <div
              key={month}
              className={cn(
                'px-3 py-3 text-label-13 text-muted-foreground',
                index > 0 && 'border-l',
              )}
            >
              {month}
            </div>
          ))}
        </div>

        <div className="relative h-14">
          <div aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-border-strong" />
          {markers.map((marker) => {
            // Near either edge the label anchors to that edge instead of centring.
            const percent = Number.parseFloat(marker.left);
            const anchor =
              !Number.isFinite(percent) || (percent > 10 && percent < 90)
                ? 'left-1/2 -translate-x-1/2'
                : percent <= 10
                  ? 'left-0'
                  : 'right-0';
            return (
              <div
                key={`${marker.eventId}-${marker.month}-${marker.day}`}
                tabIndex={0}
                className="group absolute top-1/2 z-0 -translate-1/2 rounded-full p-1.5 outline-none hover:z-10 focus-visible:z-10 focus-visible:ring-3 focus-visible:ring-ring/50"
                // Runtime position of the event's date on the strip; clamped so 31 December stays on it.
                style={{ left: `clamp(0.5rem, ${marker.left}, calc(100% - 0.5rem))` }}
              >
                <Dot
                  color={marker.color}
                  className="size-2.5 ring-2 ring-background transition-transform group-hover:scale-150 group-focus-visible:scale-150 motion-reduce:transition-none"
                />
                <span
                  className={cn(
                    'pointer-events-none absolute top-full mt-1 rounded-md border bg-popover px-2.5 py-1 text-label-13 whitespace-nowrap text-popover-foreground opacity-0 shadow-border transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none',
                    anchor,
                  )}
                >
                  {marker.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <ol
        className="grid-ruled grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        aria-label="Events by month"
      >
        {monthGroups.map((group, index) => (
          <li
            key={group.month}
            className={cn('flex flex-col gap-3 p-5', fillRow(index, monthGroups.length))}
          >
            <span className="text-label-14 font-medium text-foreground">
              {fullMonthLabel(group.month)}
            </span>
            <ul className="flex flex-col gap-2">
              {group.markers.map((marker) => (
                <li
                  key={`${marker.eventId}-${marker.day}`}
                  className="flex gap-2 text-copy-14 text-muted-foreground"
                >
                  <Dot color={marker.color} className="mt-1.5" />
                  <span className="min-w-0">
                    <span className="text-foreground tabular-nums">{marker.day}</span>{' '}
                    {marker.title}
                  </span>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}
