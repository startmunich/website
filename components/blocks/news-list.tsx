"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type NewsItem = {
  id: string
  title: string
  href: string
  /** Formatted date: "18 Dec 2026". */
  date: string
  category: string
  excerpt?: string
  /** Opens `href` in a new tab and shows ↗. */
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type NewsListProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: NewsItem[]
  /** Show category pills built from the items' categories. */
  filter?: boolean
  /** Render the first three as larger featured cards. */
  featured?: boolean
}

function Card({ item, large }: { item: NewsItem; large?: boolean }) {
  return (
    <SmartLink
      href={item.href}
      external={item.external}
      {...item.linkProps}
      className={cn(
        "group bg-surface-subtle hover:bg-muted focus-visible:ring-ring/50 flex h-full flex-col gap-6 p-6 transition-colors outline-none focus-visible:ring-3 md:p-8",
        large && "min-h-80 md:min-h-96"
      )}
    >
      <p className="text-label-14 text-muted-foreground">
        <span className="text-foreground tabular-nums">{item.date}</span>
        {" · "}
        {item.category}
      </p>
      <h3
        className={cn(
          "text-foreground",
          large ? "text-display-32" : "text-display-24"
        )}
      >
        {item.title}
      </h3>
      {item.excerpt && (
        <p className="text-copy-14 text-muted-foreground mt-auto line-clamp-3">
          {item.excerpt}
        </p>
      )}
    </SmartLink>
  )
}

/**
 * An editorial index: category pills, then cards that are fills on the page
 * (no border, no radius) with date · category, title and excerpt. `featured`
 * renders the first three larger.
 *
 * Use it for news, blog and stories indexes. Two or three teasers on a landing
 * page fit `bento` better.
 */
function NewsList({
  items,
  filter = true,
  featured = false,
  className,
  ...props
}: NewsListProps) {
  const [category, setCategory] = React.useState("all")
  const categories = [...new Set(items.map((item) => item.category))]
  const visible =
    category === "all"
      ? items
      : items.filter((item) => item.category === category)
  const lead = featured && category === "all" ? visible.slice(0, 3) : []
  const rest = visible.slice(lead.length)

  return (
    <div
      data-slot="news-list"
      className={cn("flex flex-col gap-10", className)}
      {...props}
    >
      {filter && categories.length > 1 && (
        <RadioGroup
          aria-label="Filter by category"
          value={category}
          onValueChange={(value) => setCategory(value)}
          className="flex flex-wrap gap-1"
        >
          {["all", ...categories].map((value) => (
            <Radio.Root
              key={value}
              value={value}
              className="text-label-14 text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-checked:bg-muted data-checked:text-foreground inline-flex h-8 cursor-pointer items-center rounded-full px-3 transition-colors outline-none focus-visible:ring-3"
            >
              {value === "all" ? "All" : value}
            </Radio.Root>
          ))}
        </RadioGroup>
      )}
      {lead.length > 0 && (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {lead.map((item) => (
            <li key={item.id}>
              <Card item={item} large />
            </li>
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((item) => (
            <li key={item.id}>
              <Card item={item} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export { NewsList }
