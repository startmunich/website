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
 * Three items sit in one row from `sm`; four go two by two until `lg`, each
 * row starting flush with the content edge.
 *
 * Use it once per page for real, sourced numbers. Not for live metrics in apps
 * (use `Stat` / `StatGroup`), never for decorative or round invented numbers.
 */
function StatsRow({ items, className, ...props }: StatsRowProps) {
  return (
    <div
      data-slot="stats-row"
      className={cn(
        "grid grid-cols-1 divide-y border-y sm:divide-y-0",
        items.length === 3
          ? "sm:grid-cols-3 sm:divide-x"
          : "sm:grid-cols-2 lg:grid-cols-4 lg:divide-x",
        className
      )}
      {...props}
    >
      {items.map((item) => (
        <dl
          key={item.id ?? item.label}
          className={cn(
            "flex min-w-0 flex-col gap-2 py-8 sm:px-6 sm:py-10 sm:first:pl-0 lg:px-8 lg:first:pl-0",
            items.length !== 3 && "sm:max-lg:odd:pl-0"
          )}
        >
          {/* The term comes first in the source (valid <dl>, read as
              "label, value"); order-first shows the number on top. */}
          <dt className="text-label-16 text-foreground font-medium">
            {item.label}
          </dt>
          <dd
            className={cn(
              "text-display-56 text-foreground order-first tabular-nums",
              items.length === 3
                ? "sm:text-display-40 md:text-display-56 lg:text-display-72"
                : "md:text-display-72"
            )}
          >
            {item.value}
          </dd>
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
