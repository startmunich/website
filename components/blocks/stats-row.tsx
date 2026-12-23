import type * as React from "react"

import { cn } from "@/lib/utils"

export type StatsRowItem = {
  /** The number, with its suffix: "500+", "21", "€12M", or a node (an animated counter). */
  value: React.ReactNode
  label: string
  /** Stable React key when labels repeat. */
  id?: string
  /** One or two lines of context: period, source. */
  description?: React.ReactNode
}

export type StatsRowProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: StatsRowItem[]
}

/**
 * Three or four big proof numbers in a row, divided by hairlines: value in
 * light display type with tabular figures, a label, a short description.
 *
 * Use it once per page for real, sourced numbers. Not for live metrics in apps
 * (use `Stat` / `StatGroup`), never for decorative or round invented numbers.
 */
function StatsRow({ items, className, ...props }: StatsRowProps) {
  return (
    <div
      data-slot="stats-row"
      className={cn(
        "grid grid-cols-1 divide-y border-y sm:grid-cols-2 sm:divide-y-0 lg:divide-x",
        items.length === 3 ? "lg:grid-cols-3" : "lg:grid-cols-4",
        className
      )}
      {...props}
    >
      {items.map((item) => (
        <dl
          key={item.id ?? item.label}
          className="flex flex-col gap-2 py-8 sm:px-6 sm:py-10 sm:first:pl-0 lg:px-8"
        >
          <dd className="text-display-56 text-foreground md:text-display-72 order-first tabular-nums">
            {item.value}
          </dd>
          <dt className="text-label-16 text-foreground font-medium">
            {item.label}
          </dt>
          {item.description && (
            <dd className="text-copy-14 text-muted-foreground max-w-[32ch]">
              {item.description}
            </dd>
          )}
        </dl>
      ))}
    </div>
  )
}

export { StatsRow }
