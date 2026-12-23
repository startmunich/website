import { ArrowRightIcon, ArrowUpRightIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type BentoItem = {
  title: string
  description?: React.ReactNode
  /** An illustration, product mock or photo; it fills the top of the card. */
  media?: React.ReactNode
  href?: string
  /** Opens `href` in a new tab and shows ↗. */
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
  /** Stable React key when titles repeat. */
  id?: string
  /** Span two columns on desktop. */
  wide?: boolean
}

export type BentoProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: BentoItem[]
  columns?: 2 | 3
  /**
   * Give every media area this aspect ratio (media then fills it, e.g. a
   * `next/image` with `fill`). A card that spans two or three columns widens
   * the ratio by as much, so its media keeps the row's height. Omit for media
   * that sizes itself (at least 192px, 256px from md).
   */
  mediaAspect?: BentoAspect
  /** A short last row is filled by its last card, so the grid never ends on an empty cell. */
  fillLastRow?: boolean
}

export type BentoAspect = "4/3" | "3/2" | "16/9" | "1/1"

type Span = 1 | 2 | 3

// Literal class names, so Tailwind sees every one: [ratio][span] per breakpoint.
const ASPECT: Record<
  BentoAspect,
  Record<"base" | "md" | "lg", Record<Span, string>>
> = {
  "4/3": {
    base: { 1: "aspect-4/3", 2: "aspect-8/3", 3: "aspect-4/1" },
    md: { 1: "md:aspect-4/3", 2: "md:aspect-8/3", 3: "md:aspect-4/1" },
    lg: { 1: "lg:aspect-4/3", 2: "lg:aspect-8/3", 3: "lg:aspect-4/1" },
  },
  "3/2": {
    base: { 1: "aspect-3/2", 2: "aspect-3/1", 3: "aspect-9/2" },
    md: { 1: "md:aspect-3/2", 2: "md:aspect-3/1", 3: "md:aspect-9/2" },
    lg: { 1: "lg:aspect-3/2", 2: "lg:aspect-3/1", 3: "lg:aspect-9/2" },
  },
  "16/9": {
    base: { 1: "aspect-video", 2: "aspect-32/9", 3: "aspect-16/3" },
    md: { 1: "md:aspect-video", 2: "md:aspect-32/9", 3: "md:aspect-16/3" },
    lg: { 1: "lg:aspect-video", 2: "lg:aspect-32/9", 3: "lg:aspect-16/3" },
  },
  "1/1": {
    base: { 1: "aspect-square", 2: "aspect-2/1", 3: "aspect-3/1" },
    md: { 1: "md:aspect-square", 2: "md:aspect-2/1", 3: "md:aspect-3/1" },
    lg: { 1: "lg:aspect-square", 2: "lg:aspect-2/1", 3: "lg:aspect-3/1" },
  },
}

const SPAN = {
  md: { 1: "md:col-span-1", 2: "md:col-span-2", 3: "md:col-span-3" },
  lg: { 1: "lg:col-span-1", 2: "lg:col-span-2", 3: "lg:col-span-3" },
} as const

/** Columns each card spans at md and lg (phones: always one). */
function spans(items: BentoItem[], columns: 2 | 3, fillLastRow: boolean) {
  const at = (cols: number) => {
    const result = items.map((item) => (item.wide ? 2 : 1) as Span)
    if (fillLastRow && result.length > 0) {
      // Auto-placement: a wide card that doesn't fit wraps to the next row.
      let used = 0
      for (const span of result) used = used + span > cols ? span : used + span
      const last = result.length - 1
      result[last] = Math.min(cols, result[last]! + (cols - used)) as Span
    }
    return result
  }
  const md = at(2)
  const lg = columns === 3 ? at(3) : md
  return items.map((_, index) => ({ md: md[index]!, lg: lg[index]! }))
}

/**
 * Square-cornered hairline cards with a media area on top and the title and
 * one line of description at the bottom: "Recently at START", latest news,
 * upcoming flagships. Two columns from md, three from lg with `columns={3}`;
 * `wide` cards span two. With `mediaAspect`, media of wide and row-filling
 * cards stays as tall as its neighbours'.
 *
 * Use it for 2–6 visual items. Text-only peers go in `feature-grid`; long
 * lists of articles in `news-list`.
 */
function Bento({
  items,
  columns = 2,
  mediaAspect,
  fillLastRow = false,
  className,
  ...props
}: BentoProps) {
  const layout = spans(items, columns, fillLastRow)
  return (
    <div
      data-slot="bento"
      className={cn(
        "grid grid-cols-1 gap-5",
        columns === 2 ? "md:grid-cols-2" : "md:grid-cols-2 lg:grid-cols-3",
        className
      )}
      {...props}
    >
      {items.map((item, index) => {
        const span = layout[index]!
        const aspect = mediaAspect && ASPECT[mediaAspect]
        const body = (
          <>
            {item.media && (
              <div
                className={cn(
                  "bg-surface-subtle relative overflow-hidden border-b",
                  aspect
                    ? [
                        "shrink-0",
                        aspect.base[1],
                        aspect.md[span.md],
                        columns === 3 && aspect.lg[span.lg],
                      ]
                    : "min-h-48 flex-1 md:min-h-64"
                )}
              >
                {item.media}
              </div>
            )}
            <div className={cn("flex items-end gap-4 p-6", aspect && "flex-1")}>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h3 className="text-display-24 text-foreground">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-copy-14 text-muted-foreground">
                    {item.description}
                  </p>
                )}
              </div>
              {item.href && item.external && (
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                />
              )}
              {item.href && !item.external && (
                <ArrowRightIcon
                  aria-hidden="true"
                  className="text-muted-foreground group-hover:text-foreground size-4 shrink-0 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              )}
            </div>
          </>
        )
        const className = cn(
          "group flex flex-col border bg-background",
          span.md > 1 && SPAN.md[span.md],
          columns === 3 && span.lg !== span.md && SPAN.lg[span.lg]
        )
        const key = item.id ?? item.title
        return item.href ? (
          <SmartLink
            key={key}
            href={item.href}
            external={item.external}
            {...item.linkProps}
            className={cn(
              className,
              "hover:border-border-strong transition-colors"
            )}
          >
            {body}
          </SmartLink>
        ) : (
          <div key={key} className={className}>
            {body}
          </div>
        )
      })}
    </div>
  )
}

export { Bento }
