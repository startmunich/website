"use client"

import { ArrowLeftIcon } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"

import { cn } from "@/lib/utils"
import type { LinkAttributes } from "@/components/ui/smart-link"

/** The Navigation API (Chromium, Safari 26+); typed loosely because TS's DOM lib may lack it. */
interface NavigationLike {
  currentEntry?: { index: number } | null
  entries?: () => { url: string | null }[]
}

/**
 * The previous history entry's path, when it is a page of this site. The
 * Navigation API only lists same-origin entries; without it, a same-origin
 * referrer stands in (full page loads only).
 */
function previousSitePath(): string | undefined {
  const navigation = (window as unknown as { navigation?: NavigationLike })
    .navigation
  const index = navigation?.currentEntry?.index
  if (navigation?.entries && typeof index === "number") {
    if (index < 1) return undefined
    const url = navigation.entries()[index - 1]?.url
    if (!url) return undefined
    // Guard anyway: an initial `about:blank` entry can be listed too.
    const previous = new URL(url)
    return previous.origin === window.location.origin
      ? previous.pathname
      : undefined
  }
  if (!document.referrer || window.history.length < 2) return undefined
  const referrer = new URL(document.referrer)
  return referrer.origin === window.location.origin
    ? referrer.pathname
    : undefined
}

// Nothing to subscribe to: the snapshot only differs between server and client.
const subscribe = () => () => undefined

export type BackLinkProps = LinkAttributes & {
  /** The parent index, e.g. `/startups`. Also the target without JavaScript or in a new tab. */
  href: string
  /** The parent's name in sentence case, e.g. "startups": the link reads "Back to startups". */
  label?: string
  /** Replaces the text entirely, e.g. "All posts". */
  children?: React.ReactNode
  /**
   * Go back in history on a plain click when the previous page was on this
   * site, keeping the visitor's scroll position and filters (the text then
   * reads "Back" unless that page is `href`). Default `true`; `false` always
   * navigates to `href`.
   */
  history?: boolean
  className?: string
}

/**
 * The way back from a detail page to its index: an arrow and "Back to
 * <parent>", muted until hovered, once per page above the title. It is a real
 * link to the parent, so it works without JavaScript and in a new tab; a plain
 * click goes back in history instead when the visitor came from another page
 * of this site. 44px tall for touch, without adding to the layout.
 */
function BackLink({
  href,
  label,
  children,
  history = true,
  className,
  onClick,
  ...props
}: BackLinkProps) {
  const router = useRouter()
  // Read after hydration only: the server has no history, so it renders "Back to <label>".
  const previous = React.useSyncExternalStore(
    subscribe,
    () => (history ? previousSitePath() : undefined),
    () => undefined
  )

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event)
    if (!history || event.defaultPrevented) return
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    if (previousSitePath() === undefined) return
    event.preventDefault()
    router.back()
  }

  const text =
    children ??
    (previous && previous !== href
      ? "Back"
      : label
        ? `Back to ${label}`
        : "Back")

  return (
    <Link
      href={href}
      onClick={handleClick}
      data-slot="back-link"
      {...props}
      className={cn(
        "group text-label-14 text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 -my-3 inline-flex min-h-11 w-fit items-center gap-1.5 rounded-sm font-medium transition-colors outline-none focus-visible:ring-3",
        className
      )}
    >
      <ArrowLeftIcon
        aria-hidden="true"
        className="size-4 transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none"
      />
      {text}
    </Link>
  )
}

export { BackLink }
