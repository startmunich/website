"use client"

import { CheckIcon, ChevronRightIcon, CopyIcon } from "lucide-react"
import Link from "next/link"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type ArticleLayoutProps = Omit<
  React.ComponentProps<"article">,
  "title"
> & {
  title: string
  /** Breadcrumb trail above the title; the last entry is the current section. */
  breadcrumbs?: { label: string; href: string }[]
  /** Author line or avatars under the title. */
  byline?: React.ReactNode
  /** Formatted date, shown in the aside. */
  date?: string
  /** "6 min read". */
  readingTime?: string
  /** The article as Markdown: adds a "Copy page" button for agents and notes. */
  markdown?: string
  /** The body. Plain elements get prose styles (headings, lists, links, code). */
  children: React.ReactNode
  /** Content after the body, e.g. a `cta-band`. */
  footer?: React.ReactNode
}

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
                    <Link href={crumb.href} className="hover:text-foreground">
                      {crumb.label}
                    </Link>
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
        <div className="text-copy-16 text-foreground md:text-copy-18 [&_a]:text-link [&_blockquote]:text-muted-foreground [&_code]:bg-muted [&_code]:text-copy-14-mono [&_h2]:text-display-32 [&_h3]:text-heading-20 col-span-full max-w-(--article-width) lg:col-span-7 lg:col-start-3 [&_a]:underline [&_a]:underline-offset-4 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_code]:rounded-sm [&_code]:px-1 [&_h2]:mt-12 [&_h2]:mb-4 [&_h3]:mt-8 [&_h3]:mb-3 [&_li]:mt-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-6 [&_p:first-child]:mt-0 [&_ul]:mt-6 [&_ul]:list-disc [&_ul]:pl-6">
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
