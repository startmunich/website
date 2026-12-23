import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type MicrositeLink = {
  label: string
  /** An in-page anchor (`#about`) or a URL. */
  href: string
  /** Opens in a new tab. */
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type MicrositeHeaderProps = Omit<
  React.ComponentProps<"header">,
  "children"
> & {
  /**
   * The parent brand's logo, already wrapped in a link (e.g. to the main site).
   * Name the link once: an `aria-label` on the link with `<Logo title="" />`
   * inside, or no label and the logo's own title.
   */
  logo: React.ReactNode
  /** The sub-brand or event, e.g. "Road to START Summit". */
  name: string
  /** Shown instead of `name` on phones, e.g. "RTSS". */
  shortName?: string
  /** Where the name leads; the top of the page by default. */
  nameHref?: string
  /** In-page sections, shown from `lg` (repeat them in the footer for phones). */
  links?: MicrositeLink[]
  /** The bar's one action, e.g. a tickets `Button` or link. */
  action?: React.ReactNode
  /** Target of the skip link, e.g. `#main`. */
  skipTo?: string
  skipLabel?: string
  /** Accessible name of the section navigation; defaults to "<name> sections". */
  navLabel?: string
}

const navLinkClass =
  "inline-flex h-8 items-center rounded-md px-2 text-label-14 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"

/**
 * The sticky top bar of a standalone event microsite or landing page: the
 * parent logo, a hairline, the sub-brand's name, its section anchors and one
 * action. Translucent page background with a hairline underneath; it takes
 * its colours from the surrounding `ThemeScope`.
 *
 * Use it on one-page microsites (events, programmes). The main site uses
 * `site-header`; apps use `sidebar`.
 */
function MicrositeHeader({
  id = "top",
  logo,
  name,
  shortName,
  nameHref = "#top",
  links = [],
  action,
  skipTo,
  skipLabel = "Skip to content",
  navLabel,
  className,
  ...props
}: MicrositeHeaderProps) {
  return (
    <header
      id={id}
      data-slot="microsite-header"
      className={cn(
        "bg-background/85 supports-backdrop-filter:bg-background/70 sticky top-0 z-40 border-b backdrop-blur-md",
        className
      )}
      {...props}
    >
      {skipTo && (
        <a
          href={skipTo}
          className="bg-background text-label-14 text-foreground shadow-border sr-only z-50 rounded-md px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {skipLabel}
        </a>
      )}
      <div className="page-container h-header flex items-center gap-4">
        <div className="flex shrink-0 items-center">{logo}</div>
        <span aria-hidden="true" className="bg-border h-6 w-px shrink-0" />
        <a
          href={nameHref}
          className="text-label-14 text-foreground focus-visible:ring-ring/50 min-w-0 truncate rounded-sm font-medium focus-visible:ring-3 focus-visible:outline-none"
        >
          {shortName ? (
            <>
              <span className="sm:hidden">{shortName}</span>
              <span className="hidden sm:inline">{name}</span>
            </>
          ) : (
            name
          )}
        </a>
        {links.length > 0 && (
          <nav
            aria-label={navLabel ?? `${name} sections`}
            className="ml-auto hidden items-center lg:flex"
          >
            {links.map((link) => (
              <SmartLink
                key={link.href}
                href={link.href}
                external={link.external}
                {...link.linkProps}
                className={navLinkClass}
              >
                {link.label}
              </SmartLink>
            ))}
          </nav>
        )}
        {action && (
          <div
            className={cn(
              "ml-auto flex shrink-0 items-center",
              links.length > 0 && "lg:ml-2"
            )}
          >
            {action}
          </div>
        )}
      </div>
    </header>
  )
}

export { MicrositeHeader }
