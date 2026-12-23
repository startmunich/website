"use client"

import { CheckIcon, ChevronRightIcon, CopyIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type ArticleLayoutProps = Omit<
  React.ComponentProps<"article">,
  "title"
> & {
  title: string
  /**
   * A way back above the title, e.g. `<BackLink href="/news" label="news" />`
   * (item `back-link`). Shown in place of the breadcrumbs, or before them.
   */
  back?: React.ReactNode
  /** Breadcrumb trail above the title; the last entry is the current section. */
  breadcrumbs?: {
    label: string
    href: string
    /** A Lucide icon or other small node before the label, e.g. `<HouseIcon />`. */
    icon?: React.ReactNode
    linkProps?: LinkAttributes
  }[]
  /** Author line or avatars under the title. */
  byline?: React.ReactNode
  /** Formatted date, shown in the aside. */
  date?: string
  /** "6 min read". */
  readingTime?: string
  /** The article as Markdown: adds a "Copy page" button for agents and notes. */
  markdown?: string
  /**
   * The body. Plain elements get prose styles (headings, lists, links, code)
   * at element specificity; wrap components in `<div className="not-prose">`.
   */
  children: React.ReactNode
  /** Content after the body, e.g. a `cta-band`. */
  footer?: React.ReactNode
}

/**
 * Prose styles for the plain elements of the body (Markdown output). The
 * selectors weigh no more than a bare element (`:where(…) a`), so any class on
 * a component passed as a child wins,
 * and nothing inside `.not-prose` is touched: wrap embedded components
 * (cards, buttons, videos) in `<div className="not-prose">`.
 */
const PROSE = [
  "[:where(&)_a:not(:where(.not-prose,.not-prose_*))]:text-link",
  "[:where(&)_a:not(:where(.not-prose,.not-prose_*))]:underline",
  "[:where(&)_a:not(:where(.not-prose,.not-prose_*))]:underline-offset-4",
  "[:where(&)_blockquote:not(:where(.not-prose,.not-prose_*))]:border-l-2",
  "[:where(&)_blockquote:not(:where(.not-prose,.not-prose_*))]:pl-4",
  "[:where(&)_blockquote:not(:where(.not-prose,.not-prose_*))]:text-muted-foreground",
  "[:where(&)_code:not(:where(.not-prose,.not-prose_*))]:rounded-sm",
  "[:where(&)_code:not(:where(.not-prose,.not-prose_*))]:bg-muted",
  "[:where(&)_code:not(:where(.not-prose,.not-prose_*))]:px-1",
  "[:where(&)_code:not(:where(.not-prose,.not-prose_*))]:text-copy-14-mono",
  "[:where(&)_h2:not(:where(.not-prose,.not-prose_*))]:mt-12",
  "[:where(&)_h2:not(:where(.not-prose,.not-prose_*))]:mb-4",
  "[:where(&)_h2:not(:where(.not-prose,.not-prose_*))]:text-display-32",
  "[:where(&)_h3:not(:where(.not-prose,.not-prose_*))]:mt-8",
  "[:where(&)_h3:not(:where(.not-prose,.not-prose_*))]:mb-3",
  "[:where(&)_h3:not(:where(.not-prose,.not-prose_*))]:text-heading-20",
  "[:where(&)_li:not(:where(.not-prose,.not-prose_*))]:mt-2",
  "[:where(&)_ol:not(:where(.not-prose,.not-prose_*))]:list-decimal",
  "[:where(&)_ol:not(:where(.not-prose,.not-prose_*))]:pl-6",
  "[:where(&)_p:not(:where(.not-prose,.not-prose_*))]:mt-6",
  "[:where(&)_ul:not(:where(.not-prose,.not-prose_*))]:mt-6",
  "[:where(&)_ul:not(:where(.not-prose,.not-prose_*))]:list-disc",
  "[:where(&)_ul:not(:where(.not-prose,.not-prose_*))]:pl-6",
  "[:where(&)_p:first-child]:mt-0",
].join(" ")

function CopyPage({ markdown }: { markdown: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timeout)
  }, [copied])
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        void navigator.clipboard.writeText(markdown).then(() => setCopied(true))
      }}
    >
      {copied ? (
        <CheckIcon data-icon="inline-start" />
      ) : (
        <CopyIcon data-icon="inline-start" />
      )}
      {copied ? "Copied" : "Copy page"}
    </Button>
  )
}

/**
 * A long-form page: breadcrumb, headline, byline, a 680px reading column in
 * 18px copy, and a sticky aside with date, reading time and "Copy page" (the
 * article as Markdown, for agents). Stacks on mobile.
 *
 * Use it for news posts, stories, startup profiles and legal pages (legal
 * pages: omit `markdown` and `footer`). Not for index pages.
 */
function ArticleLayout({
  title,
  back,
  breadcrumbs = [],
  byline,
  date,
  readingTime,
  markdown,
  children,
  footer,
  className,
  ...props
}: ArticleLayoutProps) {
  const hasAside = Boolean(date) || Boolean(readingTime) || Boolean(markdown)

  return (
    <article
      data-slot="article-layout"
      className={cn("flex flex-col", className)}
      {...props}
    >
      <div className="page-container grid-page gap-y-10 py-16 md:py-24">
        <header className="col-span-full flex flex-col gap-6 lg:col-span-8 lg:col-start-3">
          {back && <div className="flex">{back}</div>}
          {breadcrumbs.length > 0 && (
            <nav aria-label="Breadcrumb">
              <ol className="text-label-14 text-muted-foreground flex flex-wrap items-center gap-1">
                {breadcrumbs.map((crumb, index) => (
                  <li
                    key={`${crumb.label}-${crumb.href}`}
                    className="flex items-center gap-1"
                  >
                    {index > 0 && (
                      <ChevronRightIcon
                        aria-hidden="true"
                        className="size-3.5"
                      />
                    )}
                    <SmartLink
                      href={crumb.href}
                      {...crumb.linkProps}
                      className="hover:text-foreground inline-flex items-center gap-1.5 transition-colors [&_svg]:size-4 [&_svg]:shrink-0"
                    >
                      {crumb.icon}
                      {crumb.label}
                    </SmartLink>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <h1 className="text-display-40 text-foreground md:text-display-48">
            {title}
          </h1>
          {byline && (
            <div className="text-label-14 text-muted-foreground">{byline}</div>
          )}
        </header>
        <div
          className={cn(
            "text-copy-16 text-foreground md:text-copy-18 col-span-full max-w-(--article-width) lg:col-span-7 lg:col-start-3",
            PROSE
          )}
        >
          {children}
        </div>
        {hasAside && (
          <aside className="col-span-full row-start-2 lg:col-span-2 lg:col-start-11 lg:row-start-2">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-y py-4 lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:flex-col lg:items-start lg:border-y-0 lg:py-0">
              {date && (
                <p className="text-label-14 text-foreground tabular-nums">
                  {date}
                </p>
              )}
              {readingTime && (
                <p className="text-label-14 text-muted-foreground">
                  {readingTime}
                </p>
              )}
              {markdown && <CopyPage markdown={markdown} />}
            </div>
          </aside>
        )}
      </div>
      {footer}
    </article>
  )
}

export { ArticleLayout }
