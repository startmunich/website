import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"

const UNIT_SIZE = {
  sm: "text-label-14",
  default: "text-label-16",
  lg: "text-heading-24",
  xl: "text-heading-24 md:text-heading-32",
} as const

const statValueVariants = cva("text-foreground tabular-nums", {
  variants: {
    size: {
      sm: "text-heading-24",
      default: "text-heading-32",
      lg: "text-display-48",
      xl: "text-display-48 md:text-display-72",
    },
  },
  defaultVariants: { size: "default" },
})

/**
 * One number with its label and context: KPIs in apps, proof numbers on
 * marketing pages. "Members" · **500+** · "across 21 chapters".
 *
 * The value is Geist Sans with tabular figures (never mono), the unit sits in
 * `unit` and the period or source in `description`. No icon, no coloured
 * value: colour only for a delta (`trend`). Several stats in a row go in a
 * `StatGroup`, which divides them with hairlines instead of boxing each one.
 */
function Stat({
  label,
  value,
  unit,
  description,
  trend,
  size,
  className,
  ...props
}: Omit<React.ComponentProps<"dl">, "children"> &
  VariantProps<typeof statValueVariants> & {
    label: React.ReactNode
    value: React.ReactNode
    /** Unit after the value, smaller: "%", "ms", "k". */
    unit?: React.ReactNode
    /** Period, source or comparison, one line. */
    description?: React.ReactNode
    /** A change against the previous period, e.g. `{ value: "+12%", direction: "up" }`. */
    trend?: {
      value: React.ReactNode
      direction: "up" | "down" | "flat"
      positive?: boolean
    }
  }) {
  const isLarge = size === "lg" || size === "xl"
  const good = trend?.positive ?? trend?.direction === "up"

  return (
    <dl
      data-slot="stat"
      className={cn(
        "flex min-w-0 flex-col gap-1",
        isLarge && "gap-2",
        className
      )}
      {...props}
    >
      <dt
        className={cn(
          "text-muted-foreground order-1",
          isLarge
            ? "text-label-16 text-foreground font-medium"
            : "text-label-13"
        )}
      >
        {label}
      </dt>
      <dd
        className={cn(
          statValueVariants({ size }),
          isLarge ? "order-0" : "order-2"
        )}
      >
        {value}
        {unit && (
          <span
            className={cn(
              "text-muted-foreground ml-1 font-normal tracking-normal",
              UNIT_SIZE[size ?? "default"]
            )}
          >
            {unit}
          </span>
        )}
      </dd>
      {(Boolean(description) || Boolean(trend)) && (
        <dd className="text-copy-13 text-muted-foreground order-3 flex items-center gap-2">
          {trend && (
            <span
              className={cn(
                "font-medium tabular-nums",
                trend.direction === "flat"
                  ? "text-muted-foreground"
                  : good
                    ? "text-success"
                    : "text-destructive"
              )}
            >
              {trend.value}
            </span>
          )}
          {description}
        </dd>
      )}
    </dl>
  )
}

/**
 * A row of `Stat`s divided by hairlines (2 columns on mobile, `columns` from
 * md).
 */
function StatGroup({
  columns = 4,
  className,
  ...props
}: React.ComponentProps<"div"> & { columns?: 2 | 3 | 4 }) {
  return (
    <div
      data-slot="stat-group"
      className={cn(
        "bg-border shadow-border *:bg-background grid grid-cols-1 gap-px overflow-hidden rounded-xl *:p-6 sm:grid-cols-2",
        columns === 3 && "md:grid-cols-3",
        columns === 4 && "md:grid-cols-4",
        className
      )}
      {...props}
    />
  )
}

export { Stat, StatGroup, statValueVariants }
