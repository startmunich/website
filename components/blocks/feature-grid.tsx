import {
  ArrowUpRightIcon,
  ChevronRightIcon,
  type LucideIcon,
} from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type FeatureGridItem = {
  title: string
  /** 20–30 words. */
  description: React.ReactNode
  /** A 16px Lucide icon, only when it helps scanning. */
  icon?: LucideIcon
  link?: {
    label: string
    href: string
    /** Opens in a new tab and shows ↗. */
    external?: boolean
    /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
    linkProps?: LinkAttributes
  }
}

export type FeatureGridProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: FeatureGridItem[]
  columns?: 2 | 3 | 4
  /** Give the first, most important item two columns. */
  featureFirst?: boolean
}

/**
 * Peer features, benefits or programmes in a ruled grid: cells divided by
 * hairlines, no card around each. Title, a short paragraph, optional icon and
 * "Learn more" link.
 *
 * Use it for 3–8 items of equal weight under a `SectionHeader`. For items with
 * images use `bento`; for numbers use `stats-row`.
 */
function FeatureGrid({
  items,
  columns = 3,
  featureFirst = false,
  className,
  ...props
}: FeatureGridProps) {
  return (
    <div
      data-slot="feature-grid"
      className={cn(
        "grid-ruled grid-cols-1",
        columns >= 2 && "sm:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
        columns === 4 && "lg:grid-cols-4",
        className
      )}
      {...props}
    >
      {items.map((item, index) => {
        const Icon = item.icon
        return (
          <div
            key={item.title}
            className={cn(
              "flex flex-col gap-3 p-6 md:p-8",
              featureFirst && index === 0 && "sm:col-span-2"
            )}
          >
            {Icon && (
              <Icon
                aria-hidden="true"
                className="text-foreground mb-2 size-4"
              />
            )}
            <h3 className="text-label-16 text-foreground font-medium">
              {item.title}
            </h3>
            <p className="text-copy-14 text-muted-foreground md:text-copy-16">
              {item.description}
            </p>
            {item.link && (
              <SmartLink
                href={item.link.href}
                external={item.link.external}
                {...item.link.linkProps}
                className="text-label-14 text-foreground mt-auto inline-flex items-center gap-0.5 pt-2 font-medium hover:underline"
              >
                {item.link.label}
                {item.link.external ? (
                  <ArrowUpRightIcon aria-hidden="true" className="size-3.5" />
                ) : (
                  <ChevronRightIcon aria-hidden="true" className="size-3.5" />
                )}
              </SmartLink>
            )}
          </div>
        )
      })}
    </div>
  )
}

export { FeatureGrid }
