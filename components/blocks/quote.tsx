import type * as React from "react"

import { cn } from "@/lib/utils"

export type QuoteProps = Omit<React.ComponentProps<"figure">, "children"> & {
  /** The quote, without quotation marks; one to three sentences. */
  quote: React.ReactNode
  name: string
  /** "Founder, Example GmbH". */
  role?: string
  /** A logo or avatar above the quote. */
  media?: React.ReactNode
}

/**
 * One big centred quote: optional logo or portrait, the quote in light
 * display type, then "Name · Role". It is the section; no card, no quote
 * glyph decoration.
 *
 * Use it once per page for a real testimonial with permission. Several quotes
 * go in `testimonial-grid`.
 */
function Quote({ quote, name, role, media, className, ...props }: QuoteProps) {
  return (
    <figure
      data-slot="quote"
      className={cn(
        "page-container flex flex-col items-center gap-10 py-24 text-center md:py-36",
        className
      )}
      {...props}
    >
      {media && <div className="text-foreground">{media}</div>}
      <blockquote className="text-display-32 text-foreground md:text-display-48 max-w-[28ch]">
        <p>“{quote}”</p>
      </blockquote>
      <figcaption className="text-label-14 text-muted-foreground">
        <span className="text-foreground font-medium">{name}</span>
        {role && <> · {role}</>}
      </figcaption>
    </figure>
  )
}

export { Quote }
