import { ChevronRightIcon } from "lucide-react"
import Link from "next/link"
import type * as React from "react"

import { cn } from "@/lib/utils"

export type SplitShowcaseProps = Omit<
  React.ComponentProps<"section">,
  "title"
> & {
  /** Two short lines. */
  title: React.ReactNode
  /** A large product mock or photo; it fades into the page at the bottom. */
  media: React.ReactNode
  /** The proof sentence: `highlight` (subject and number) in the foreground… */
  highlight: string
  /** …and the rest of the sentence muted. */
  rest: string
  /** A label for the link list, e.g. "Explore". */
  linksLabel?: string
  links?: { label: string; href: string }[]
  /** Put the media on the left; alternate between consecutive showcases. */
  reverse?: boolean
}

/**
 * A proof showcase: a two-line heading, a large media panel that fades out at
 * the bottom, and beside it one split-tone proof sentence ("**60+ events**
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
          <div className="col-span-full overflow-hidden mask-b-from-60% lg:col-span-8">
            <div className="bg-surface-subtle shadow-border aspect-[4/3] overflow-hidden rounded-xl md:aspect-[16/10]">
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
                      <Link
                        href={link.href}
                        className="text-label-14 text-foreground inline-flex items-center gap-0.5 font-medium hover:underline"
                      >
                        {link.label}
                        <ChevronRightIcon
                          aria-hidden="true"
                          className="size-3.5"
                        />
                      </Link>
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
