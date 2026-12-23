import type * as React from "react"

import { cn } from "@/lib/utils"

/** The sub-brands START Munich UI ships a `theme-*` item for. */
export type SubBrand = "global" | "hack" | "summit" | "fellowship"

/**
 * Puts a subtree (a microsite, an event page, one section) in a sub-brand
 * theme: `<ThemeScope theme="hack">…</ThemeScope>`.
 *
 * Dialogs, sheets, menus, popovers, tooltips and toasts render in portals on
 * `<body>`, outside the subtree, so a plain `className="theme-hack"` leaves
 * them in the START colours. While a `ThemeScope` with `portals` (the default)
 * is on the page, they take its theme too (CSS only, from the `theme-*` item).
 * Use one portal-theming scope per page; set `portals={false}` on a scope that
 * is only a themed band inside a START page.
 *
 * Needs the theme's item: `shadcn add startmunich/ui/theme-hack`.
 */
function ThemeScope({
  theme,
  portals = true,
  className,
  ...props
}: React.ComponentProps<"div"> & {
  theme: SubBrand
  /** Also theme popups and toasts rendered in portals. */
  portals?: boolean
}) {
  return (
    <div
      data-slot="theme-scope"
      data-theme-portals={portals ? theme : undefined}
      className={cn(`theme-${theme}`, className)}
      {...props}
    />
  )
}

export { ThemeScope }
