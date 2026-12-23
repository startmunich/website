"use client"

import { NavigationMenu } from "@base-ui/react/navigation-menu"
import { ArrowUpRightIcon, ChevronDownIcon, MenuIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"
import { ThemeSwitcher } from "@/components/ui/theme-switcher"

export type SiteHeaderLink = {
  label: string
  href: string
  /** Opens in a new tab and shows ↗. */
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type SiteHeaderGroup = {
  /** Small muted column label: "Community", "Flagships". */
  label: string
  links: SiteHeaderLink[]
}

export type SiteHeaderItem =
  | (SiteHeaderLink & { groups?: never })
  | { label: string; groups: SiteHeaderGroup[]; href?: never }

export type SiteHeaderAction = {
  label: string
  href: string
  /** `primary` is the one pink action; everything else is outlined. */
  variant?: "primary" | "outline" | "ghost"
  external?: boolean
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type SiteHeaderProps = Omit<
  React.ComponentProps<"header">,
  "children"
> & {
  /**
   * The logo, already wrapped in a link to the home page. Name the link once:
   * an `aria-label` on the link with `<Logo title="" />` inside, or no label
   * and the logo's own title.
   */
  logo: React.ReactNode
  /** At most five items. An item with `groups` opens a typographic mega menu. */
  items: SiteHeaderItem[]
  /** Right-hand actions; at most one `primary`. */
  actions?: SiteHeaderAction[]
  /** Show the theme switcher in the mobile menu. */
  themeSwitcher?: boolean
  /** Accessible name of the main navigation. */
  navLabel?: string
}

function TextLink({
  link,
  className,
  onNavigate,
  ...props
}: Omit<React.ComponentProps<"a">, "href"> & {
  link: SiteHeaderLink
  onNavigate?: () => void
}) {
  const content = (
    <>
      {link.label}
      {link.external && (
        <ArrowUpRightIcon aria-hidden="true" className="size-4 shrink-0" />
      )}
    </>
  )
  return (
    <SmartLink
      {...props}
      {...link.linkProps}
      href={link.href}
      external={link.external}
      className={className}
      onClick={(event) => {
        props.onClick?.(event)
        link.linkProps?.onClick?.(event)
        onNavigate?.()
      }}
    >
      {content}
    </SmartLink>
  )
}

function ActionLink({
  action,
  className,
}: {
  action: SiteHeaderAction
  className?: string
}) {
  const variant =
    action.variant === "primary" ? "default" : (action.variant ?? "outline")
  return (
    <TextLink
      link={action}
      className={cn(buttonVariants({ variant, size: "default" }), className)}
    />
  )
}

/**
 * The site header of a marketing site: logo left, up to five navigation items
 * (an item with `groups` opens a full-width typographic mega menu: muted
 * column labels over large links, no icons or descriptions), actions right.
 * Sticky, 64px, on the page background with a hairline underneath. On mobile
 * the navigation moves into a sheet with accordions and stacked actions.
 *
 * Use it once per page, as the first element of the layout. Not for app
 * chrome: dashboards use the `sidebar` item.
 */
function SiteHeader({
  logo,
  items,
  actions = [],
  themeSwitcher = true,
  navLabel = "Main",
  className,
  ...props
}: SiteHeaderProps) {
  const headerRef = React.useRef<HTMLElement>(null)
  const [open, setOpen] = React.useState(false)
  const close = () => setOpen(false)

  return (
    <header
      ref={headerRef}
      data-slot="site-header"
      className={cn(
        "h-header bg-background sticky top-0 z-50 shadow-[0_1px_0_0_var(--border)]",
        className
      )}
      {...props}
    >
      <div className="page-container flex h-full items-center gap-6">
        <div className="flex shrink-0 items-center">{logo}</div>

        <NavigationMenu.Root
          aria-label={navLabel}
          className="hidden min-w-0 flex-1 md:block"
        >
          <NavigationMenu.List className="flex items-center gap-1">
            {items.map((item) =>
              item.groups ? (
                <NavigationMenu.Item key={item.label}>
                  <NavigationMenu.Trigger className="group text-label-14 text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-popup-open:text-foreground inline-flex h-8 items-center gap-1 rounded-md px-2.5 transition-colors outline-none focus-visible:ring-3">
                    {item.label}
                    <NavigationMenu.Icon className="transition-transform duration-200 group-data-popup-open:rotate-180 motion-reduce:transition-none">
                      <ChevronDownIcon
                        aria-hidden="true"
                        className="size-3.5"
                      />
                    </NavigationMenu.Icon>
                  </NavigationMenu.Trigger>
                  <NavigationMenu.Content className="page-container py-8 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none">
                    <div className="flex flex-wrap gap-x-16 gap-y-8">
                      {item.groups.map((group) => (
                        <div
                          key={group.label}
                          className="flex w-56 flex-col gap-3"
                        >
                          <p className="text-label-14 text-muted-foreground">
                            {group.label}
                          </p>
                          <ul className="flex flex-col gap-1">
                            {group.links.map((link) => (
                              <li key={`${link.label}-${link.href}`}>
                                <NavigationMenu.Link
                                  render={
                                    <TextLink
                                      link={link}
                                      className="text-display-20 text-foreground/80 hover:text-foreground focus-visible:ring-ring/50 inline-flex items-center gap-1.5 rounded-sm py-0.5 transition-colors outline-none focus-visible:ring-3"
                                    />
                                  }
                                />
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </NavigationMenu.Content>
                </NavigationMenu.Item>
              ) : (
                <NavigationMenu.Item key={item.label}>
                  <NavigationMenu.Link
                    render={
                      <TextLink
                        link={item}
                        className="text-label-14 text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 inline-flex h-8 items-center gap-1 rounded-md px-2.5 transition-colors outline-none focus-visible:ring-3"
                      />
                    }
                  />
                </NavigationMenu.Item>
              )
            )}
          </NavigationMenu.List>

          <NavigationMenu.Portal>
            <NavigationMenu.Backdrop className="top-header bg-background/60 fixed inset-0 z-40 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
            <NavigationMenu.Positioner
              anchor={headerRef}
              side="bottom"
              align="start"
              sideOffset={0}
              collisionPadding={0}
              className="z-50 w-(--anchor-width)"
            >
              <NavigationMenu.Popup className="bg-background w-(--anchor-width) shadow-[0_1px_0_0_var(--border)] outline-none">
                <NavigationMenu.Viewport />
              </NavigationMenu.Popup>
            </NavigationMenu.Positioner>
          </NavigationMenu.Portal>
        </NavigationMenu.Root>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {actions.map((action) => (
            <ActionLink
              key={`${action.label}-${action.href}`}
              action={action}
            />
          ))}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto md:hidden"
                aria-label="Open menu"
              />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent
            side="right"
            className="w-full gap-0 overflow-y-auto p-6 pt-14 data-[side=right]:sm:max-w-sm"
          >
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <nav aria-label={navLabel} className="flex flex-col">
              <Accordion className="flex flex-col">
                {items.map((item) =>
                  item.groups ? (
                    <AccordionItem
                      key={item.label}
                      value={item.label}
                      className="border-b"
                    >
                      <AccordionTrigger className="py-3 hover:no-underline">
                        <span className="text-display-24 text-foreground">
                          {item.label}
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="flex flex-col gap-5 pb-5">
                        {item.groups.map((group) => (
                          <div
                            key={group.label}
                            className="flex flex-col gap-2"
                          >
                            <p className="text-label-13 text-muted-foreground">
                              {group.label}
                            </p>
                            {group.links.map((link) => (
                              <TextLink
                                key={`${link.label}-${link.href}`}
                                link={link}
                                onNavigate={close}
                                className="text-copy-18 text-foreground inline-flex items-center gap-1.5 no-underline!"
                              />
                            ))}
                          </div>
                        ))}
                      </AccordionContent>
                    </AccordionItem>
                  ) : (
                    <TextLink
                      key={item.label}
                      link={item}
                      onNavigate={close}
                      className="text-display-24 text-foreground flex items-center gap-1.5 border-b py-3"
                    />
                  )
                )}
              </Accordion>
            </nav>
            {actions.length > 0 && (
              <div className="mt-8 flex flex-col gap-3">
                {actions.map((action) => (
                  <ActionLink
                    key={`${action.label}-${action.href}`}
                    action={action}
                    className="h-10 w-full"
                  />
                ))}
              </div>
            )}
            {themeSwitcher && (
              <div className="mt-8 flex items-center justify-between">
                <span className="text-label-14 text-muted-foreground">
                  Theme
                </span>
                <ThemeSwitcher size="sm" />
              </div>
            )}
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}

export { SiteHeader }
