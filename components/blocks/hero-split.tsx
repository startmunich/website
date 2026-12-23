import { ArrowUpRightIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { GridGuides } from "@/components/ui/grid-guides"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type HeroAction = {
  label: string
  href: string
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type HeroSplitProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** A short sentence-case line above the headline: the programme, a date, a category. */
  label?: React.ReactNode
  /** The claim, ≤ 8 words, sentence case. */
  title: React.ReactNode
  /** One paragraph, 20–35 words. */
  description?: React.ReactNode
  /** The first is the page's one pink action; the rest are outlined. */
  actions?: HeroAction[]
  /** Proof under the fold line: a stat, a logo row. Spans the full width. */
  children?: React.ReactNode
  /** A hairline frame around the hero. */
  guides?: boolean
  /** Plus signs on the frame's corners (with `guides`). Default `true`; the brand prefers `false`. */
  crosses?: boolean
  /** `h1` on a page's first section (default), `h2` elsewhere. */
  as?: "h1" | "h2"
}

/**
 * The default page hero: headline in columns 1–7, the paragraph and up to two
 * pill actions in columns 8–12, vertically aligned to the headline's last
 * line. Stacks on mobile with full-width actions.
 *
 * Use it for most pages (about, partners, apply, programme pages). A short
 * headline with nothing beside it uses `hero-centered`.
 */
function HeroSplit({
  title,
  description,
  actions = [],
  children,
  guides = false,
  crosses = true,
  label,
  as: Heading = "h1",
  className,
  ...props
}: HeroSplitProps) {
  return (
    <section
      data-slot="hero-split"
      className={cn("relative", className)}
      {...props}
    >
      <div className="page-container relative">
        {guides && (
          // Inset 24px from the hero's edges: the crosses reach 10px past the
          // frame and must never sit under a sticky header.
          <GridGuides
            columns={1}
            crosses={crosses}
            className="inset-y-6 mx-(--page-margin)"
          />
        )}
        <div
          className={cn(
            "grid-page relative gap-y-8 py-24 md:py-32 lg:py-40",
            guides && "px-4 md:px-8"
          )}
        >
          <div className="col-span-full flex flex-col gap-4 lg:col-span-7">
            {label && (
              <p className="text-label-14 text-muted-foreground flex items-center gap-2 font-medium [&_svg]:size-4">
                {label}
              </p>
            )}
            <Heading className="text-display-40 text-foreground md:text-display-56 lg:text-display-64">
              {title}
            </Heading>
          </div>
          {(Boolean(description) || actions.length > 0) && (
            <div className="col-span-full flex flex-col gap-8 lg:col-span-4 lg:col-start-9 lg:self-end">
              {description && (
                <p className="text-copy-18 text-muted-foreground max-w-[65ch]">
                  {description}
                </p>
              )}
              {actions.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row">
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
          )}
        </div>
        {children && <div className="relative pb-16 md:pb-24">{children}</div>}
      </div>
    </section>
  )
}

export { HeroSplit }
