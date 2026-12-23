import { ChevronRightIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type AnnouncementProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  /** 1–2 words, e.g. "New", "Applications". Shown as a small pink pill. */
  badge?: string
  /** One sentence. */
  text: React.ReactNode
  link?: {
    label: string
    href: string
    external?: boolean
    /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
    linkProps?: LinkAttributes
  }
}

/**
 * A quiet, in-flow announcement row under the header: badge, one sentence and
 * a pill link ("Read the recap ›"). Centred; wraps to two lines on mobile.
 *
 * Use it for one current thing (an open application window, a new report).
 * Not a coloured strip, never a scrolling ticker, never more than one.
 */
function Announcement({
  badge,
  text,
  link,
  className,
  ...props
}: AnnouncementProps) {
  return (
    <div
      data-slot="announcement"
      className={cn(
        "page-container flex flex-wrap items-center justify-center gap-x-3 gap-y-2 pt-8 text-center",
        className
      )}
      {...props}
    >
      {badge && (
        <span className="bg-primary/10 text-label-12 text-link inline-flex h-5 items-center rounded-full px-2 font-medium">
          {badge}
        </span>
      )}
      <span className="text-label-14 text-foreground text-balance">{text}</span>
      {link && (
        <SmartLink
          href={link.href}
          external={link.external}
          {...link.linkProps}
          className="text-label-13 text-foreground shadow-border hover:bg-muted inline-flex h-7 items-center gap-0.5 rounded-full pr-2 pl-3 font-medium transition-colors"
        >
          {link.label}
          <ChevronRightIcon aria-hidden="true" className="size-3.5" />
        </SmartLink>
      )}
    </div>
  )
}

export { Announcement }
