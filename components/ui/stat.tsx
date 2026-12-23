import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const UNIT_SIZE = {
  sm: "text-label-14",
  default: "text-label-16",
  lg: "text-heading-20 sm:text-heading-24",
  xl: "text-heading-24 md:text-heading-32",
} as const

const statValueVariants = cva("text-foreground tabular-nums", {
  variants: {
    size: {
      sm: "text-heading-24",
      default: "text-heading-32",
      lg: "text-display-40 sm:text-display-48",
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

type StatColumns = 1 | 2 | 3 | 4 | 5

// Literal class strings, so Tailwind sees every one.
const COLUMNS = {
  base: {
    1: "grid-cols-1",
    2: "grid-cols-2",
    3: "grid-cols-3",
    4: "grid-cols-4",
    5: "grid-cols-5",
  },
  sm: {
    1: "sm:grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-4",
    5: "sm:grid-cols-5",
  },
  md: {
    1: "md:grid-cols-1",
    2: "md:grid-cols-2",
    3: "md:grid-cols-3",
    4: "md:grid-cols-4",
    5: "md:grid-cols-5",
  },
  lg: {
    1: "lg:grid-cols-1",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
    5: "lg:grid-cols-5",
  },
} as const

// The last stat spans what is left of its row, so a short row has no empty cell.
const LAST_SPAN = {
  base: {
    1: "*:last:col-span-1",
    2: "*:last:col-span-2",
    3: "*:last:col-span-3",
    4: "*:last:col-span-4",
    5: "*:last:col-span-5",
  },
  sm: {
    1: "sm:*:last:col-span-1",
    2: "sm:*:last:col-span-2",
    3: "sm:*:last:col-span-3",
    4: "sm:*:last:col-span-4",
    5: "sm:*:last:col-span-5",
  },
  md: {
    1: "md:*:last:col-span-1",
    2: "md:*:last:col-span-2",
    3: "md:*:last:col-span-3",
    4: "md:*:last:col-span-4",
    5: "md:*:last:col-span-5",
  },
  lg: {
    1: "lg:*:last:col-span-1",
    2: "lg:*:last:col-span-2",
    3: "lg:*:last:col-span-3",
    4: "lg:*:last:col-span-4",
    5: "lg:*:last:col-span-5",
  },
} as const

type Breakpoint = keyof typeof COLUMNS

/** Columns of a `StatGroup`: one number, or per screen size. */
type StatGroupColumns =
  | StatColumns
  | {
      /** Phones (default 1). */
      mobile?: StatColumns
      /** From 640px (`sm`, default 2). */
      tablet?: StatColumns
      /** From 768px (`md`); the number form sets this. */
      desktop?: StatColumns
      /** From 1024px (`lg`), when the desktop row needs more room first. */
      wide?: StatColumns
    }

function resolveColumns(columns: StatGroupColumns) {
  const spec = typeof columns === "number" ? { desktop: columns } : columns
  const tablet = spec.tablet ?? Math.min(2, spec.desktop ?? 2)
  return {
    base: spec.mobile ?? 1,
    sm: tablet,
    md: spec.desktop ?? tablet,
    lg: spec.wide ?? spec.desktop ?? tablet,
  } as Record<Breakpoint, StatColumns>
}

/**
 * A row of `Stat`s divided by hairlines: 1 column on phones, 2 from `sm`,
 * `columns` (2–5) from `md`. Pass `{ mobile, tablet, desktop, wide }` to set
 * each size. When the last row is short, its last stat spans the rest of the
 * row, so there is never an empty cell.
 *
 * The cells have no fill of their own: they sit on whatever surface the group
 * is on (the page, a card, a popover), like `grid-ruled`. Cells are 16px
 * padded on phones, 24px from `sm`.
 */
function StatGroup({
  columns = 4,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { columns?: StatGroupColumns }) {
  const resolved = resolveColumns(columns)
  const count = React.Children.toArray(children).length
  const classes = (Object.keys(COLUMNS) as Breakpoint[]).flatMap((bp) => {
    const cols = resolved[bp]
    const rest = count % cols
    return [
      COLUMNS[bp][cols],
      LAST_SPAN[bp][(rest === 0 ? 1 : cols - rest + 1) as StatColumns],
    ]
  })

  return (
    <div
      data-slot="stat-group"
      className={cn(
        "grid-ruled overflow-hidden rounded-xl *:p-4 sm:*:p-6",
        classes,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export { Stat, StatGroup, statValueVariants }
