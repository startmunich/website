"use client"

import { Radio } from "@base-ui/react/radio"
import { RadioGroup } from "@base-ui/react/radio-group"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"

import { cn } from "@/lib/utils"

const THEMES = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "system", label: "System", icon: MonitorIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
] as const

type ThemeValue = (typeof THEMES)[number]["value"]

// Nothing to subscribe to: the snapshot only differs between server and client.
const subscribe = () => () => undefined

/**
 * Segmented Light / System / Dark control (Geist's theme switcher). Needs
 * `ThemeProvider` above it.
 *
 * Use it once per app: in the site footer, the mobile menu or a settings
 * page. Not in the header and not on every page. `size="sm"` for footers and
 * menus. In a dropdown-only header, use `ModeToggle` instead.
 */
function ThemeSwitcher({
  size = "default",
  className,
  ...props
}: Omit<React.ComponentProps<typeof RadioGroup>, "value" | "onValueChange"> & {
  size?: "sm" | "default"
}) {
  const { theme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  // Before hydration the stored theme is unknown: render no selection.
  const value = mounted ? ((theme ?? "system") as ThemeValue) : null

  return (
    <RadioGroup
      data-slot="theme-switcher"
      data-size={size}
      aria-label="Colour theme"
      value={value}
      onValueChange={(next) => setTheme(next as ThemeValue)}
      className={cn(
        "shadow-border inline-flex items-center gap-0.5 rounded-full p-0.5",
        className
      )}
      {...props}
    >
      {THEMES.map(({ value: option, label, icon: Icon }) => (
        <Radio.Root
          key={option}
          value={option}
          aria-label={label}
          title={label}
          className={cn(
            "text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 data-checked:bg-muted data-checked:text-foreground data-checked:shadow-border inline-flex items-center justify-center rounded-full transition-colors outline-none focus-visible:ring-3",
            size === "sm" ? "size-7 [&_svg]:size-3.5" : "size-8 [&_svg]:size-4"
          )}
        >
          <Icon aria-hidden="true" />
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

export { ThemeSwitcher }
