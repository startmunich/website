import type * as React from "react"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

/** "Felix Haas" → "FH", "Lio" → "LI": the fallback for a person (or a company) without a photo. */
function initials(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const first = words[0] ?? ""
  const last = words.length > 1 ? (words[words.length - 1] ?? "") : ""
  return (last ? first.charAt(0) + last.charAt(0) : first.slice(0, 2)).toUpperCase()
}

// xl and 2xl are sized by `className` on the `default` Avatar. On `sm` or `lg`
// the Avatar's `data-[size=…]:size-*` variant would beat a plain `size-14` and
// keep the avatar at 24 or 40px (src/lib/person-avatar.test.ts).
const SIZES = {
  sm: { avatar: "sm", className: undefined, text: "text-label-12" },
  default: { avatar: "default", className: undefined, text: "text-label-13" },
  lg: { avatar: "lg", className: undefined, text: "text-label-14" },
  xl: { avatar: "default", className: "size-14", text: "text-heading-16" },
  "2xl": {
    avatar: "default",
    className: "size-20 md:size-24",
    text: "text-heading-20",
  },
} as const

export type PersonAvatarProps = Omit<
  React.ComponentProps<typeof Avatar>,
  "children" | "size"
> & {
  /** The person's full name: the initials come from it. */
  name: string
  /** A real photo of this person. Without one the avatar shows initials, never a stock image. */
  src?: string
  /**
   * 24, 32 (default), 40, 56 or 80/96px (`2xl`, the `people-grid` portrait).
   * The initials step with it on the type scale.
   */
  size?: keyof typeof SIZES
}

/**
 * A person's round portrait, or their initials on a quiet fill: the one
 * avatar for people (boards, founders, authors, testimonials). The photo is
 * decorative (`alt=""`): put the name next to it in text.
 */
function PersonAvatar({
  name,
  src,
  size = "default",
  className,
  ...props
}: PersonAvatarProps) {
  const config = SIZES[size]
  return (
    <Avatar
      size={config.avatar}
      className={cn(config.className, className)}
      {...props}
    >
      {src && <AvatarImage src={src} alt="" className="object-cover" />}
      <AvatarFallback className={cn(config.text, "font-medium")}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}

export { initials, PersonAvatar }
