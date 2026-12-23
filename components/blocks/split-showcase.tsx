import { ArrowUpRightIcon, ChevronRightIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type SplitShowcaseProps = Omit<
  React.ComponentProps<"section">,
  "title"
> & {
  /** Two short lines. */
  title: React.ReactNode
  /**
   * A large product mock or photo. The box is `relative`, so `next/image`
   * with `fill` works inside it.
   */
  media: React.ReactNode
  /** Fade the media into the page at the bottom (for mocks taller than the box). */
  fade?: boolean
  /** The proof sentence: `highlight` (subject and number) in the foreground… */
  highlight: string
  /** …and the rest of the sentence muted. */
  rest: string
  /** A label for the link list, e.g. "Explore". */
  linksLabel?: string
  links?: {
    label: string
    href: string
    /** Opens in a new tab and shows ↗. */
    external?: boolean
    /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
    linkProps?: LinkAttributes
  }[]
  /** Put the media on the left; alternate between consecutive showcases. */
  reverse?: boolean
}

/**
 * A proof showcase: a two-line heading, a large media panel (optionally
 * fading out at the bottom), and beside it one split-tone proof sentence ("**60+ events**
 * every semester, run by students.") with a few links.
 *
 * Use two or three in a row for a page's pillars, alternating `reverse`. Not
 * for features without a visual; use `feature-grid`.
 */
function SplitShowcase({
  title,
  media,
  highlight,
  rest,
  linksLabel = "Explore",
  links = [],
  reverse = false,
  fade = false,
  className,
  ...props
}: SplitShowcaseProps) {
  return (
    <section
      data-slot="split-showcase"
      className={cn("section-y", className)}
      {...props}
    >
      <div className="page-container flex flex-col gap-12">
        <h2
          className={cn(
            "text-display-32 text-foreground md:text-display-48 lg:text-display-56 max-w-[18ch]",
            reverse && "lg:self-end lg:text-right"
          )}
        >
          {title}
        </h2>
        <div
          className={cn(
            "grid-page gap-y-10",
            reverse && "lg:[&>*:first-child]:order-last"
          )}
        >
          <div
            className={cn(
              "col-span-full lg:col-span-8",
              fade && "overflow-hidden mask-b-from-60%"
            )}
          >
            <div className="bg-surface-subtle shadow-border relative aspect-[4/3] overflow-hidden rounded-xl md:aspect-[16/10]">
              {media}
            </div>
          </div>
          <div className="col-span-full flex flex-col gap-8 lg:col-span-4 lg:pt-4">
            <p className="text-display-24 text-muted-foreground">
              <span className="text-foreground">{highlight}</span> {rest}
            </p>
            {links.length > 0 && (
              <div className="flex flex-col gap-3">
                <p className="text-label-14 text-muted-foreground">
                  {linksLabel}
                </p>
                <ul className="flex flex-col gap-2">
                  {links.map((link) => (
                    <li key={`${link.label}-${link.href}`}>
                      <SmartLink
                        href={link.href}
                        external={link.external}
                        {...link.linkProps}
                        className="text-label-14 text-foreground inline-flex items-center gap-0.5 font-medium hover:underline"
                      >
                        {link.label}
                        {link.external ? (
                          <ArrowUpRightIcon
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        ) : (
                          <ChevronRightIcon
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        )}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export { SplitShowcase }
