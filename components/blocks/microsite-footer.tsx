import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type MicrositeFooterLink = {
  label: string
  href: string
  /** Opens in a new tab (with a screen-reader hint). Use it for the parent site when the microsite is embedded. */
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type MicrositeFooterColumn = {
  /** Small muted label: "On this page", "START Munich". */
  title: string
  links: MicrositeFooterLink[]
}

export type MicrositeFooterProps = Omit<
  React.ComponentProps<"footer">,
  "children"
> & {
  /** The parent brand's logo (not linked, or linked to the main site). */
  logo?: React.ReactNode
  /** The sub-brand or event. */
  name: string
  /** One line about it, under the name. */
  description?: React.ReactNode
  /** One or two link columns: the page's sections, then the parent site and legal pages. */
  columns: MicrositeFooterColumn[]
  /** The bottom row: copyright, a directions link, … */
  legal?: React.ReactNode
  /** Screen-reader hint after external links. */
  newTabLabel?: string
}

const linkClass =
  "-mx-2 inline-flex min-h-8 items-center rounded-md px-2 text-label-14 text-foreground transition-colors hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"

/**
 * The quiet footer of a standalone microsite: logo, name and one line, up to
 * two link columns (the page's sections; the way back to the main site and
 * its legal pages) and a legal row. It takes its colours from the surrounding
 * `ThemeScope`.
 *
 * Use it with `microsite-header`. The main site uses `site-footer`.
 */
function MicrositeFooter({
  logo,
  name,
  description,
  columns,
  legal,
  newTabLabel = "(opens in a new tab)",
  className,
  ...props
}: MicrositeFooterProps) {
  return (
    <footer
      data-slot="microsite-footer"
      className={cn("bg-background border-t", className)}
      {...props}
    >
      <div className="page-container grid-page gap-y-10 py-16">
        <div className="col-span-full flex flex-col gap-4 md:col-span-6 lg:col-span-5">
          {logo && <div className="flex self-start">{logo}</div>}
          <p className="text-label-16 text-foreground font-medium">{name}</p>
          {description && (
            <p className="text-copy-14 text-muted-foreground max-w-[45ch]">
              {description}
            </p>
          )}
        </div>
        {columns.length > 0 && (
          <nav
            aria-label={`${name} footer`}
            className="col-span-full grid grid-cols-2 gap-8 md:col-span-6 lg:col-span-5 lg:col-start-8"
          >
            {columns.map((column) => (
              <div key={column.title} className="flex flex-col gap-3">
                <p className="text-label-13 text-muted-foreground">
                  {column.title}
                </p>
                <ul className="flex flex-col gap-1">
                  {column.links.map((link) => (
                    <li key={`${link.label}-${link.href}`}>
                      <SmartLink
                        href={link.href}
                        external={link.external}
                        {...link.linkProps}
                        className={linkClass}
                      >
                        {link.label}
                        {link.external && (
                          <span className="sr-only"> {newTabLabel}</span>
                        )}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        )}
        {legal && (
          <div className="text-label-13 text-muted-foreground col-span-full flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-6">
            {legal}
          </div>
        )}
      </div>
    </footer>
  )
}

export { MicrositeFooter }
