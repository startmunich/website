import { ArrowUpRightIcon } from "lucide-react"
import Link from "next/link"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { GridGuides } from "@/components/ui/grid-guides"

export type HeroAction = {
  label: string
  href: string
  external?: boolean
}

export type HeroSplitProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** The claim, ≤ 8 words, sentence case. */
  title: React.ReactNode
  /** One paragraph, 20–35 words. */
  description?: React.ReactNode
  /** The first is the page's one pink action; the rest are outlined. */
  actions?: HeroAction[]
  /** Proof under the fold line: a stat, a logo row. Spans the full width. */
  children?: React.ReactNode
  /** A hairline frame with corner crosses around the hero. */
  guides?: boolean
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
          <GridGuides columns={1} crosses className="mx-(--page-margin)" />
        )}
        <div
          className={cn(
            "grid-page relative gap-y-8 py-24 md:py-32 lg:py-40",
            guides && "px-4 md:px-8"
          )}
        >
          <Heading className="text-display-40 text-foreground md:text-display-56 lg:text-display-64 col-span-full lg:col-span-7">
            {title}
          </Heading>
          {(Boolean(description) || actions.length > 0) && (
            <div className="col-span-full flex flex-col gap-8 lg:col-span-4 lg:col-start-9 lg:self-end">
              {description && (
                <p className="text-copy-18 text-muted-foreground">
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
                    return action.external ? (
                      <a
                        key={`${action.label}-${action.href}`}
                        href={action.href}
                        target="_blank"
                        rel="noreferrer"
                        className={className}
                      >
                        {action.label}
                        <ArrowUpRightIcon data-icon="inline-end" />
                      </a>
                    ) : (
                      <Link
                        key={`${action.label}-${action.href}`}
                        href={action.href}
                        className={className}
                      >
                        {action.label}
                      </Link>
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
