import type * as React from "react"

import { cn } from "@/lib/utils"

export type Testimonial = {
  quote: React.ReactNode
  name: string
  role?: string
  /** Portrait or company logo, bottom right. */
  media?: React.ReactNode
}

export type TestimonialGridProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  items: Testimonial[]
}

/**
 * Two to six quotes in a two-column grid divided by hairlines: the quote in
 * muted copy, name and role bottom left, logo or portrait bottom right.
 *
 * Use it on journey, apply and partner pages. A single standout quote uses
 * `quote`.
 */
function TestimonialGrid({ items, className, ...props }: TestimonialGridProps) {
  return (
    <div
      data-slot="testimonial-grid"
      className={cn("grid-ruled grid-cols-1 md:grid-cols-2", className)}
      {...props}
    >
      {items.map((item) => (
        <figure
          key={item.name}
          className="flex flex-col justify-between gap-10 p-8 md:p-12"
        >
          <blockquote className="text-copy-18 text-muted-foreground md:text-copy-20">
            <p>“{item.quote}”</p>
          </blockquote>
          <figcaption className="flex items-center gap-4">
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-label-14 text-foreground font-medium">
                {item.name}
              </span>
              {item.role && (
                <span className="text-label-14 text-muted-foreground">
                  {item.role}
                </span>
              )}
            </div>
            {item.media && <div className="shrink-0">{item.media}</div>}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export { TestimonialGrid }
