"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { ArrowUpRightIcon, CalendarIcon, SearchIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type EventListItem = {
  id: string
  title: string
  /** Kind of event, 1–2 words: "Workshop", "Flagship". */
  type: string
  /** Human date or range, already formatted: "12–14 Mar 2027". */
  date: string
  description?: string
  /** Where it takes place: "Munich", "Online". Shown in the `compact` variant, one line. */
  place?: string
  /**
   * A cover image (`<img>`, or `next/image` with `fill`): 16:9 above the card,
   * square in the `compact` variant (a thumbnail beside the text on phones).
   */
  image?: React.ReactNode
  /** Where the card links: the event page, a recap, a registration page. Omit for no link. */
  link?: {
    label: string
    href: string
    /** Opens in a new tab and shows ↗. */
    external?: boolean
    /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
    linkProps?: LinkAttributes
  }
  /** Which filter tab it belongs to, e.g. "upcoming" or "past". Not needed without filters. */
  group?: string
  /** Attributes for the item's `<li>`, e.g. `{ "data-testid": "event-card" }`. */
  itemProps?: Omit<React.ComponentProps<"li">, "children"> &
    Partial<Record<`data-${string}`, string | number | boolean>>
}

export type EventListProps = Omit<React.ComponentProps<"div">, "children"> & {
  events: EventListItem[]
  /**
   * Filter tabs; "all" is added in front. Values match `EventListItem.group`.
   * `false` (or `[]`) hides the tabs; with `search={false}` too there is no
   * filter row at all, e.g. for a list that is already filtered.
   */
  filters?: { value: string; label: string }[] | false
  /** Show a search field that filters titles and descriptions. */
  search?: boolean
  /**
   * `default`: chrome-less cards, three columns. `compact`: hairline tiles with
   * a square cover, four columns from lg, a thumbnail row on phones; the whole
   * tile is the link, the title clamps to two lines, so tiles in a row share
   * one height.
   */
  variant?: "default" | "compact"
  emptyTitle?: string
  emptyDescription?: string
}

/**
 * An index of events: segmented filter (All / Upcoming / Past), optional
 * search, and a three-column grid of chrome-less cards (type and date, title,
 * description, one link).
 *
 * Use it on an events or programmes index. A handful of featured events on a
 * landing page go in `bento`. Filter state is local; for shareable filters,
 * control it from the URL in the app.
 */
function EventList({
  events,
  filters = [
    { value: "upcoming", label: "Upcoming" },
    { value: "past", label: "Past" },
  ],
  search = true,
  variant = "default",
  emptyTitle = "No events match",
  emptyDescription = "Try another filter or a shorter search.",
  className,
  ...props
}: EventListProps) {
  const [filter, setFilter] = React.useState("all")
  const [query, setQuery] = React.useState("")
  const tabs =
    filters && filters.length > 0
      ? [{ value: "all", label: "All" }, ...filters]
      : []
  const needle = query.trim().toLowerCase()
  const visible = events.filter(
    (event) =>
      (filter === "all" || event.group === filter) &&
      (!needle ||
        `${event.title} ${event.description ?? ""}`
          .toLowerCase()
          .includes(needle))
  )

  return (
    <div
      data-slot="event-list"
      className={cn("flex flex-col gap-10", className)}
      {...props}
    >
      {(tabs.length > 0 || search) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          {tabs.length > 0 && (
            <RadioGroup
              aria-label="Filter events"
              value={filter}
              onValueChange={(value) => setFilter(value)}
              className="flex flex-wrap gap-1"
            >
              {tabs.map((tab) => (
                <Radio.Root
                  key={tab.value}
                  value={tab.value}
                  className="text-label-14 text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-checked:bg-muted data-checked:text-foreground inline-flex h-8 cursor-pointer items-center rounded-full px-3 transition-colors outline-none focus-visible:ring-3"
                >
                  {tab.label}
                </Radio.Root>
              ))}
            </RadioGroup>
          )}
          {search && (
            <div className="relative sm:ml-auto sm:w-64">
              <SearchIcon
                aria-hidden="true"
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${events.length} events…`}
                aria-label="Search events"
                className="rounded-full pl-9"
              />
            </div>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <Empty className="border py-16" aria-live="polite">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarIcon />
            </EmptyMedia>
            <EmptyTitle>{emptyTitle}</EmptyTitle>
            <EmptyDescription>{emptyDescription}</EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : variant === "compact" ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((event) => (
            <EventTile key={event.id} event={event} />
          ))}
        </ul>
      ) : (
        <ul className="grid grid-cols-1 gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((event) => (
            <li
              key={event.id}
              {...event.itemProps}
              className={cn("flex flex-col gap-4", event.itemProps?.className)}
            >
              {event.image && (
                <div className="bg-surface-subtle shadow-border relative mb-2 aspect-video overflow-hidden rounded-lg [&_img]:size-full [&_img]:object-cover">
                  {event.image}
                </div>
              )}
              <div className="flex items-center gap-3">
                <Badge variant="secondary">{event.type}</Badge>
                <span className="text-label-14 text-muted-foreground tabular-nums">
                  {event.date}
                </span>
              </div>
              <h3 className="text-display-24 text-foreground">{event.title}</h3>
              {event.description && (
                <p className="text-copy-14 text-muted-foreground">
                  {event.description}
                </p>
              )}
              {event.link && (
                <SmartLink
                  href={event.link.href}
                  external={event.link.external}
                  {...event.link.linkProps}
                  className="text-label-14 text-foreground mt-auto inline-flex items-center gap-1 self-start pt-2 font-medium hover:underline"
                >
                  {event.link.label}
                  {event.link.external && (
                    <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                  )}
                </SmartLink>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** One event in the `compact` variant: a square-cornered hairline tile. */
function EventTile({ event }: { event: EventListItem }) {
  const link = event.link
  const body = (
    <>
      <div className="bg-surface-subtle relative w-28 shrink-0 overflow-hidden border-r sm:aspect-square sm:w-auto sm:border-r-0 sm:border-b [&_img]:size-full [&_img]:object-cover">
        {event.image ?? (
          <CalendarIcon
            aria-hidden="true"
            className="text-muted-foreground absolute top-1/2 left-1/2 size-6 -translate-1/2"
          />
        )}
      </div>
      <div className="flex min-w-0 flex-1 items-start gap-4 p-4 sm:p-5">
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex min-w-0 items-center gap-3">
            <Badge variant="secondary" className="shrink-0">
              {event.type}
            </Badge>
            <span className="text-label-13 text-muted-foreground truncate tabular-nums">
              {event.date}
            </span>
          </div>
          <h3
            title={event.title}
            className="text-heading-16 text-foreground sm:text-heading-20 line-clamp-2 min-h-[2lh]"
          >
            {event.title}
          </h3>
          <p
            title={event.place}
            className="text-copy-14 text-muted-foreground truncate"
          >
            {/* Reserve the line without a place, so tiles keep one height. */}
            {event.place ?? "\u00a0"}
          </p>
        </div>
        {link?.external && (
          <ArrowUpRightIcon
            aria-hidden="true"
            className="text-muted-foreground group-hover:text-foreground mt-auto size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
          />
        )}
      </div>
    </>
  )
  const tileClass =
    "group flex h-full flex-row border sm:flex-col focus-visible:ring-ring/50 transition-colors outline-none focus-visible:ring-3"

  return (
    <li
      {...event.itemProps}
      className={cn("min-w-0", event.itemProps?.className)}
    >
      {link ? (
        <SmartLink
          href={link.href}
          external={link.external}
          {...link.linkProps}
          className={cn(tileClass, "hover:border-border-strong")}
        >
          {body}
          {link.external && (
            <span className="sr-only"> (opens in a new tab)</span>
          )}
        </SmartLink>
      ) : (
        <div className={tileClass}>{body}</div>
      )}
    </li>
  )
}

export { EventList }
