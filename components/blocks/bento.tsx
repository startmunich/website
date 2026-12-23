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
}

/**
 * Square-cornered hairline cards with a media area on top and the title and
 * one line of description at the bottom: "Recently at START", latest news,
 * upcoming flagships.
 *
 * Use it for 2–6 visual items. Text-only peers go in `feature-grid`; long
 * lists of articles in `news-list`.
 */
function Bento({ items, columns = 2, className, ...props }: BentoProps) {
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
      {items.map((item) => {
        const body = (
          <>
            {item.media && (
              <div className="bg-surface-subtle relative min-h-48 flex-1 overflow-hidden border-b md:min-h-64">
                {item.media}
              </div>
            )}
            <div className="flex items-end gap-4 p-6">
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
          item.wide && "md:col-span-2"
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
