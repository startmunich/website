import { ArrowUpRightIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"
import { ThemeSwitcher } from "@/components/ui/theme-switcher"

export type SiteFooterLink = {
  label: string
  href: string
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type SiteFooterColumn = {
  /** Column heading, sentence case: "Community", "Legal". */
  title: string
  links: SiteFooterLink[]
}

export type SiteFooterProps = Omit<
  React.ComponentProps<"footer">,
  "children"
> & {
  /** Sitemap columns: 2 per row on mobile, 3 on tablets, up to 6 on desktop. */
  columns: SiteFooterColumn[]
  /** The logo mark, shown in the bottom row. */
  logo?: React.ReactNode
  /** A live line next to the logo, e.g. `<StatusDot status="success" label="Applications open" />`. */
  status?: React.ReactNode
  /** Small links in the bottom row: socials, imprint. */
  meta?: SiteFooterLink[]
  /** Copyright or legal line. */
  legal?: React.ReactNode
  /** Show the Light / System / Dark switcher. On by default: this is its home. */
  themeSwitcher?: boolean
}

function FooterLink({
  link,
  inline = false,
  className,
}: {
  link: SiteFooterLink
  /** Sitemap links: inline, so a wrapped label keeps its ↗ after the last word. */
  inline?: boolean
  className?: string
}) {
  return (
    <SmartLink
      href={link.href}
      external={link.external}
      {...link.linkProps}
      className={className}
    >
      {link.label}
      {link.external && (
        <ArrowUpRightIcon
          aria-hidden="true"
          className={cn("size-3.5", inline && "ml-1 inline align-[-0.125em]")}
        />
      )}
    </SmartLink>
  )
}

/**
 * The quiet site footer: a sitemap in columns, then one row with the logo, a
 * live status line, the theme switcher and small links. Same background as
 * the page, separated by a hairline; never a coloured band.
 *
 * Use it once per marketing page. The theme switcher lives here (and in the
 * mobile menu), not in the header. Apps with a sidebar don't need it.
 */
function SiteFooter({
  columns,
  logo,
  status,
  meta = [],
  legal,
  themeSwitcher = true,
  className,
  ...props
}: SiteFooterProps) {
  const linkClass =
    "inline-flex items-center gap-1 text-label-14 text-muted-foreground transition-colors hover:text-foreground"

  return (
    <footer
      data-slot="site-footer"
      className={cn("bg-background border-t", className)}
      {...props}
    >
      <div className="page-container flex flex-col gap-16 py-16 md:py-20">
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-6"
        >
          {columns.map((column) => (
            <div key={column.title} className="flex flex-col gap-4">
              <p className="text-label-14 text-foreground font-medium">
                {column.title}
              </p>
              <ul className="flex flex-col gap-3">
                {column.links.map((link) => (
                  <li
                    key={`${link.label}-${link.href}`}
                    className="text-label-14"
                  >
                    <FooterLink
                      link={link}
                      inline
                      className="text-label-14 text-muted-foreground hover:text-foreground transition-colors"
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="flex flex-col gap-6 md:flex-row md:items-center">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            {logo}
            {status}
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-4 md:ml-auto">
            {meta.map((link) => (
              <FooterLink
                key={`${link.label}-${link.href}`}
                link={link}
                className={linkClass}
              />
            ))}
            {themeSwitcher && <ThemeSwitcher size="sm" />}
          </div>
        </div>
        {legal && (
          <p className="text-label-13 text-muted-foreground -mt-10">{legal}</p>
        )}
      </div>
    </footer>
  )
}

export { SiteFooter }
