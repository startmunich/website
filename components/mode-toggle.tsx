"use client"

import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const MODES = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "System", icon: MonitorIcon },
] as const

// Nothing to subscribe to: the snapshot only differs between server and client.
const subscribe = () => () => undefined

/**
 * Light / dark / system switcher. Needs `ThemeProvider` (theme-provider) above
 * it. Renders a neutral icon until hydration so server and client markup match.
 */
function ModeToggle({
  align = "end",
}: {
  align?: React.ComponentProps<typeof DropdownMenuContent>["align"]
}) {
  const { theme = "system", setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const Icon = MODES.find((mode) => mode.value === theme)?.icon ?? MonitorIcon

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Change colour theme"
          />
        }
      >
        {mounted ? <Icon /> : <MonitorIcon />}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="w-36">
        <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
          {MODES.map(({ value, label, icon: ItemIcon }) => (
            <DropdownMenuRadioItem key={value} value={value}>
              <ItemIcon />
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { ModeToggle }
