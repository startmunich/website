import type * as React from "react"

import { cn } from "@/lib/utils"

/**
 * The page column: 1400px of content, 24px margins, centred. Every page
 * section's content sits in one. Use `size="article"` for a 680px reading
 * column (articles, legal pages, forms).
 */
function Container({
  size = "page",
  className,
  ...props
}: React.ComponentProps<"div"> & { size?: "page" | "article" }) {
  return (
    <div
      data-slot="container"
      className={cn(
        "page-container",
        size === "article" &&
          "max-w-[calc(var(--article-width)+2*var(--page-margin))]",
        className
      )}
      {...props}
    />
  )
}

/**
 * One band of a page with the standard vertical rhythm (64px mobile, 96px
 * tablet, 120px desktop) and its content in a `Container`. Sections are
 * separated by space, or by one hairline with `divider`, never by alternating
 * background colours.
 */
function Section({
  divider = false,
  contained = true,
  className,
  children,
  ...props
}: React.ComponentProps<"section"> & {
  /** A 1px hairline across the top. */
  divider?: boolean
  /** Wrap children in a `Container`. Off for full-bleed content. */
  contained?: boolean
}) {
  return (
    <section
      data-slot="section"
      className={cn("section-y", divider && "border-t", className)}
      {...props}
    >
      {contained ? <Container>{children}</Container> : children}
    </section>
  )
}

const TITLE_SIZE = {
  display: "text-display-32 md:text-display-48 lg:text-display-56",
  app: "text-heading-24 md:text-heading-32",
} as const

/**
 * The opener of a section: an optional sentence-case `label`, the heading and
 * a one-paragraph `description`.
 *
 * - `align="start"` (default): stacked, left-aligned.
 * - `align="split"`: heading left, description right from 50% (Vercel's
 *   enterprise pattern) from `lg`; stacked below, where a half-width column
 *   would squeeze a display heading into short lines.
 * - `align="center"`: only for a short heading with nothing beside it.
 *
 * Write the heading as the claim, 3–7 words, sentence case. A two-tone heading
 * puts the second half in `<span className="text-muted-foreground">`. Use
 * `label` only where it adds information the heading lacks; never in capitals.
 */
function SectionHeader({
  label,
  title,
  description,
  action,
  align = "start",
  size = "display",
  as: Heading = "h2",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  label?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Links or buttons under the description. */
  action?: React.ReactNode
  align?: "start" | "center" | "split"
  /** `display` for marketing pages (weight 450), `app` for product UI (600). */
  size?: keyof typeof TITLE_SIZE
  as?: "h1" | "h2" | "h3"
}) {
  return (
    <div
      data-slot="section-header"
      data-align={align}
      className={cn(
        "flex flex-col gap-4",
        align === "center" && "items-center text-center",
        align === "split" && "lg:grid lg:grid-cols-2 lg:items-end lg:gap-12",
        className
      )}
      {...props}
    >
      <div
        className={cn(
          "flex flex-col gap-3",
          align === "center" && "items-center"
        )}
      >
        {label && (
          <p className="text-label-14 text-muted-foreground flex items-center gap-2 font-medium [&_svg]:size-4">
            {label}
          </p>
        )}
        <Heading
          className={cn(
            "text-foreground max-w-[20ch]",
            TITLE_SIZE[size],
            align === "split" && "lg:max-w-none"
          )}
        >
          {title}
        </Heading>
      </div>
      {(Boolean(description) || Boolean(action)) && (
        <div
          className={cn(
            "flex flex-col gap-6",
            align === "center" && "items-center"
          )}
        >
          {description && (
            <p className="text-copy-16 text-muted-foreground md:text-copy-18 max-w-[60ch]">
              {description}
            </p>
          )}
          {action && (
            <div className="flex flex-wrap items-center gap-3">{action}</div>
          )}
        </div>
      )}
    </div>
  )
}

export { Container, Section, SectionHeader }
