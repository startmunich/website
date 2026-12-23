import { ArrowUpRightIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { GridGuides } from "@/components/ui/grid-guides"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type HeroCenteredAction = {
  label: string
  href: string
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type HeroCenteredProps = Omit<
  React.ComponentProps<"section">,
  "title"
> & {
  /** A short headline, ≤ 6 words. */
  title: React.ReactNode
  description?: React.ReactNode
  /** At most two; the first is the pink action. Omit on index pages. */
  actions?: HeroCenteredAction[]
  /** Decoration behind the text (a sparse field of logo marks, a photo). Keep it quiet. */
  background?: React.ReactNode
  /** Hairline guides around the text block. */
  guides?: boolean
  /** Plus signs on the guides' corners (with `guides`). Default `true`; the brand prefers `false`. */
  crosses?: boolean
  as?: "h1" | "h2"
  /** Content under the text, e.g. filters of an index page. */
  children?: React.ReactNode
}

/**
 * A centred hero for index pages (events, news, members) and short
 * statements: headline, two-line lead, optional actions.
 *
 * Use it only when the headline is short and nothing sits beside it. Pages
 * with a paragraph and actions use `hero-split`.
 */
function HeroCentered({
  title,
  description,
  actions = [],
  background,
  guides = false,
  crosses = true,
  as: Heading = "h1",
  children,
  className,
  ...props
}: HeroCenteredProps) {
  return (
    <section
      data-slot="hero-centered"
      className={cn(
        "relative isolate",
        Boolean(background) && "overflow-hidden",
        className
      )}
      {...props}
    >
      {background && (
        <div aria-hidden="true" className="absolute inset-0 -z-10">
          {background}
        </div>
      )}
      <div className="page-container">
        <div className="relative flex flex-col items-center gap-6 px-4 py-24 text-center md:py-32">
          {guides && (
            // Inset 24px from the hero's edges: the crosses reach 10px past
            // the frame and must never sit under a sticky header or be cut
            // off by the section's overflow-hidden.
            <GridGuides columns={1} crosses={crosses} className="inset-y-6" />
          )}
          <Heading className="text-display-40 text-foreground md:text-display-64 relative max-w-[16ch]">
            {title}
          </Heading>
          {description && (
            <p className="text-copy-18 text-muted-foreground relative max-w-[52ch]">
              {description}
            </p>
          )}
          {actions.length > 0 && (
            <div className="relative mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
              {actions.map((action, index) => {
                const className = cn(
                  buttonVariants({
                    variant: index === 0 ? "default" : "outline",
                    size: "xl",
                  }),
                  "rounded-full"
                )
                return (
                  <SmartLink
                    key={`${action.label}-${action.href}`}
                    href={action.href}
                    external={action.external}
                    {...action.linkProps}
                    className={className}
                  >
                    {action.label}
                    {action.external && (
                      <ArrowUpRightIcon data-icon="inline-end" />
                    )}
                  </SmartLink>
                )
              })}
            </div>
          )}
        </div>
        {children && <div className="pb-16">{children}</div>}
      </div>
    </section>
  )
}

export { HeroCentered }
