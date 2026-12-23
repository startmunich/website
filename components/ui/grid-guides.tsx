import type * as React from "react"

import { cn } from "@/lib/utils"

type Breakpoint = "base" | "sm" | "md" | "lg" | "xl"

/** Guide columns per screen size, e.g. `{ base: 1, lg: 2 }`; a size inherits from the one below. */
export type GridGuidesColumns = Partial<Record<Breakpoint, number>> & {
  base: number
}

const BREAKPOINTS: Breakpoint[] = ["base", "sm", "md", "lg", "xl"]

// Literal class names, so Tailwind sees every one. A layer is visible from its
// breakpoint until the next one that sets a different count.
const HIDE_BELOW: Record<Breakpoint, string> = {
  base: "",
  sm: "max-sm:hidden",
  md: "max-md:hidden",
  lg: "max-lg:hidden",
  xl: "max-xl:hidden",
}
const HIDE_FROM: Record<Breakpoint, string> = {
  base: "",
  sm: "sm:hidden",
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
}

const CORNERS = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const

// Each cross is the 1px square where its two guide lines cross: the same box
// edges as the lines' borders, so both snap to the same device pixel at any
// width and pixel ratio (no translate(-50%), no centring of an even box).
// `z-1` keeps them above the content that follows the guides in the DOM.
const CORNER_POSITION: Record<(typeof CORNERS)[number], string> = {
  "top-left": "top-0 left-0",
  "top-right": "top-0 right-0",
  "bottom-left": "bottom-0 left-0",
  "bottom-right": "right-0 bottom-0",
}

/** `{ base: 1, lg: 2 }` → one layer per distinct count with the classes that show it. */
function columnLayers(columns: GridGuidesColumns) {
  const layers: { count: number; from: Breakpoint; until?: Breakpoint }[] = []
  for (const bp of BREAKPOINTS) {
    const count = columns[bp]
    if (count === undefined) continue
    const last = layers.at(-1)
    if (last?.count === count) continue
    if (last) last.until = bp
    layers.push({ count, from: bp })
  }
  return layers.map((layer) => ({
    count: layer.count,
    className: cn(
      HIDE_BELOW[layer.from],
      layer.until && HIDE_FROM[layer.until]
    ),
  }))
}

/**
 * Hairline guides on the real layout columns, drawn behind a hero or a feature
 * band: the structure made visible, never wallpaper. Put it as the first child
 * of a `relative` element whose content follows the same columns
 * (`grid-page`, or `columns` equal cells).
 *
 * Defaults to the page grid (4 columns, 6 from md, 12 from lg). `columns`
 * takes a fixed count or one per screen size (`{ base: 1, lg: 2 }` for a
 * sign-in page that splits from lg). `crosses` marks the outer corners with
 * small plus signs, centred on the line intersections: each arm reaches 10px
 * past its line, so keep 10px free around the frame (the heroes inset it
 * with `inset-y-6`) and never clip it with `overflow-hidden`. Decorative:
 * `aria-hidden`, no pointer events. At most one per view, never nested.
 */
function GridGuides({
  columns,
  rows = 1,
  crosses = false,
  dashed = false,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** A column count, or one per screen size; omit for the responsive page grid. */
  columns?: number | GridGuidesColumns
  /** Horizontal bands (1 = just the top and bottom edges). */
  rows?: number
  /** Plus signs at the four outer corners; their arms reach 10px outside the frame. */
  crosses?: boolean
  dashed?: boolean
}) {
  const line = dashed ? "border-dashed" : "border-solid"
  const layers =
    columns === undefined
      ? [{ count: 12, className: undefined, page: true }]
      : typeof columns === "number"
        ? [{ count: columns, className: undefined, page: false }]
        : columnLayers(columns).map((layer) => ({ ...layer, page: false }))

  return (
    <div
      data-slot="grid-guides"
      aria-hidden="true"
      className={cn(
        // The crosses' colour: opaque, so an arm over a guide line or over the
        // other arm paints the same pixel colour as one over the background.
        "pointer-events-none absolute inset-0 select-none [--grid-guides-cross:color-mix(in_oklab,var(--foreground)_40%,var(--background))]",
        className
      )}
      {...props}
    >
      {layers.map((layer, layerIndex) => (
        <div
          key={layerIndex}
          className={cn(
            "absolute inset-0 grid border-x",
            line,
            layer.page &&
              "grid-cols-4 md:grid-cols-6 lg:grid-cols-12 max-md:[&>*:nth-child(n+5)]:hidden md:max-lg:[&>*:nth-child(n+7)]:hidden",
            layer.className
          )}
          style={
            layer.page
              ? undefined
              : {
                  gridTemplateColumns: `repeat(${layer.count}, minmax(0, 1fr))`,
                }
          }
        >
          {Array.from({ length: layer.count }, (_, index) => (
            <div
              key={index}
              className={cn("border-l first:border-l-0", line)}
            />
          ))}
        </div>
      ))}
      <div
        className="absolute inset-0 grid"
        style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className={cn("border-t last:border-b", line)} />
        ))}
      </div>
      {crosses &&
        CORNERS.map((corner) => (
          <span
            key={corner}
            data-slot="grid-guides-cross"
            data-corner={corner}
            className={cn("absolute z-1 size-px", CORNER_POSITION[corner])}
          >
            {/* The arms: the horizontal one runs through the centre pixel,
                the vertical one is two halves so no pixel is painted twice. */}
            <span className="absolute -inset-x-2.5 inset-y-0 bg-(--grid-guides-cross)" />
            <span className="absolute inset-x-0 bottom-full h-2.5 bg-(--grid-guides-cross)" />
            <span className="absolute inset-x-0 top-full h-2.5 bg-(--grid-guides-cross)" />
          </span>
        ))}
    </div>
  )
}

export { GridGuides }
