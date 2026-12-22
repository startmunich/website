import type * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Hairline guides on the real layout columns, drawn behind a hero or a feature
 * band: the structure made visible, never wallpaper. Put it as the first child
 * of a `relative` element whose content follows the same columns
 * (`grid-page`, or `columns` equal cells).
 *
 * Defaults to the page grid (4 columns, 6 from md, 12 from lg). `crosses` marks
 * the outer corners with small plus signs. Decorative: `aria-hidden`, no
 * pointer events. At most one per view, never nested.
 */
function GridGuides({
  columns,
  rows = 1,
  crosses = false,
  dashed = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** A fixed column count; omit for the responsive page grid. */
  columns?: number
  /** Horizontal bands (1 = just the top and bottom edges). */
  rows?: number
  /** Plus signs at the four outer corners. */
  crosses?: boolean
  dashed?: boolean
}) {
  const count = columns ?? 12
  const line = dashed ? "border-dashed" : "border-solid"

  return (
    <div
      data-slot="grid-guides"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 select-none",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "absolute inset-0 grid border-x",
          line,
          columns
            ? undefined
            : "grid-cols-4 md:grid-cols-6 lg:grid-cols-12 max-md:[&>*:nth-child(n+5)]:hidden md:max-lg:[&>*:nth-child(n+7)]:hidden"
        )}
        style={
          columns
            ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }
            : undefined
        }
      >
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={cn("border-l first:border-l-0", line)} />
        ))}
      </div>
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className={cn("border-t last:border-b", line)} />
        ))}
      </div>
      {crosses &&
        (
          [
            "-top-2.5 -left-2.5",
            "-top-2.5 -right-2.5",
            "-bottom-2.5 -left-2.5",
            "-right-2.5 -bottom-2.5",
          ] as const
        ).map((position) => (
          <span
            key={position}
            className={cn(
              "before:bg-foreground/40 after:bg-foreground/40 absolute size-5 before:absolute before:top-1/2 before:left-0 before:h-px before:w-full after:absolute after:top-0 after:left-1/2 after:h-full after:w-px",
              position
            )}
          />
        ))}
    </div>
  )
}

export { GridGuides }
