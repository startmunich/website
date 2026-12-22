import Link from "next/link"
import type * as React from "react"

/**
 * Extra attributes for a link a block renders: analytics hooks (`data-*`,
 * `onClick`), `target` / `rel`, `prefetch`, `aria-*`, `id`. Every block link
 * and action accepts them as `linkProps`.
 *
 * ```tsx
 * actions={[{ label: "Apply", href: "/apply", linkProps: { "data-ph": "hero-apply", prefetch: false } }]}
 * ```
 */
export type LinkAttributes = Omit<
  React.ComponentProps<"a">,
  "href" | "children" | "className"
> & {
  /** Next.js prefetching; ignored on external links. */
  prefetch?: boolean | null
  [dataAttribute: `data-${string}`]: string | number | boolean | undefined
}

export type SmartLinkProps = LinkAttributes & {
  href: string
  /** Opens in a new tab (`target="_blank"`, `rel="noopener noreferrer"`). */
  external?: boolean
  className?: string
  children?: React.ReactNode
}

/**
 * One link for every block: `next/link` for internal routes, a plain `<a>`
 * that opens in a new tab for `external` ones. Spread a block item's
 * `linkProps` into it; they win over the defaults (`target`, `rel`).
 */
function SmartLink({
  href,
  external = false,
  prefetch,
  children,
  ...props
}: SmartLinkProps) {
  if (external)
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    )
  return (
    <Link href={href} prefetch={prefetch} {...props}>
      {children}
    </Link>
  )
}

export { SmartLink }
