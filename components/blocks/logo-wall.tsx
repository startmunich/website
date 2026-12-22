import type * as React from "react"

import { cn } from "@/lib/utils"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type LogoWallItem = {
  /** Accessible name, e.g. the company name. */
  name: string
  /** A monochrome logo in `currentColor` (SVG component or `<img>` with alt=""). */
  logo: React.ReactNode
  href?: string
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type LogoWallProps = Omit<React.ComponentProps<"section">, "title"> & {
  logos: LogoWallItem[]
  /**
   * `row`: one line spread across the container (6–8 logos); a slow marquee on
   * mobile. `grid`: a wall of many logos in cells divided by vertical hairlines.
   */
  variant?: "row" | "grid"
  /** Optional sentence above the logos, e.g. "Backed by 40 partners". */
  title?: React.ReactNode
}

function Logo({ item }: { item: LogoWallItem }) {
  const logo = (
    <span className="text-muted-foreground flex h-8 items-center justify-center transition-colors [&_img]:max-h-8 [&_svg]:max-h-8 [&_svg]:w-auto">
      {item.logo}
    </span>
  )
  return item.href ? (
    <SmartLink
      href={item.href}
      external
      aria-label={item.name}
      {...item.linkProps}
      className="hover:[&>span]:text-foreground rounded-md"
    >
      {logo}
    </SmartLink>
  ) : (
    <span role="img" aria-label={item.name}>
      {logo}
    </span>
  )
}

/**
 * Monochrome partner or alumni logos as proof. `row` sits under a hero, one
 * line, no label needed; `grid` is the full wall on a partners page.
 *
 * Logos are monochrome (`currentColor`, muted until hovered), never in their
 * brand colours, never in cards. Not for content that needs reading: use
 * `people-grid` or a list.
 */
function LogoWall({
  logos,
  variant = "row",
  title,
  className,
  ...props
}: LogoWallProps) {
  return (
    <section
      data-slot="logo-wall"
      data-variant={variant}
      className={cn("py-12 md:py-16", className)}
      {...props}
    >
      <div className="page-container flex flex-col gap-8">
        {title && (
          <p className="text-label-14 text-muted-foreground text-center">
            {title}
          </p>
        )}
        {variant === "row" ? (
          <>
            <ul className="hidden items-center justify-between gap-8 md:flex">
              {logos.map((item) => (
                <li key={item.name}>
                  <Logo item={item} />
                </li>
              ))}
            </ul>
            <div className="group relative overflow-hidden mask-x-from-85% motion-reduce:overflow-x-auto md:hidden">
              <ul className="flex w-max animate-[logo-wall-marquee_40s_linear_infinite] gap-12 pr-12 motion-reduce:animate-none">
                {[...logos, ...logos].map((item, index) => (
                  <li
                    key={`${item.name}-${index}`}
                    aria-hidden={index >= logos.length ? true : undefined}
                  >
                    <Logo item={item} />
                  </li>
                ))}
              </ul>
              <style>{`@keyframes logo-wall-marquee { to { transform: translateX(-50%); } }`}</style>
            </div>
          </>
        ) : (
          <ul className="grid-ruled grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
            {logos.map((item) => (
              <li
                key={item.name}
                className="flex h-28 items-center justify-center px-6"
              >
                <Logo item={item} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export { LogoWall }
