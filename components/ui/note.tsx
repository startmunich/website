import { cva, type VariantProps } from "class-variance-authority"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"

const noteCva = cva(
  "flex w-full flex-wrap items-start gap-x-3 gap-y-2 rounded-lg px-3 py-2.5 text-copy-14 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "text-foreground",
        info: "text-info",
        success: "text-success",
        warning: "text-warning",
        error: "text-destructive",
      },
      fill: {
        false: "border border-current/30",
        true: "",
      },
    },
    compoundVariants: [
      { variant: "default", fill: false, className: "border-border" },
      { variant: "default", fill: true, className: "bg-muted" },
      { variant: "info", fill: true, className: "bg-info/10" },
      { variant: "success", fill: true, className: "bg-success/10" },
      { variant: "warning", fill: true, className: "bg-warning/10" },
      { variant: "error", fill: true, className: "bg-destructive/10" },
    ],
    defaultVariants: { variant: "default", fill: false },
  }
)

/**
 * cva only concatenates, so the default outline's `border-border` would sit next to
 * `border-current/30` and the CSS would pick one. Merge through START's `cn` so
 * `noteVariants(…)` is correct on its own.
 */
const noteVariants: typeof noteCva = (props) => cn(noteCva(props))

const ICONS = {
  default: InfoIcon,
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  error: CircleAlertIcon,
} as const

/**
 * Inline feedback next to the thing it is about: "Applications close on
 * 15 April.", "This form saves automatically."
 *
 * One active sentence; an optional 1–2 word `label` ("Note", "Deadline") and
 * at most one `action`. No dismiss button: a note stays until the state
 * changes. Page-wide messages use a banner, transient ones a toast (`sonner`),
 * destructive confirmations an `AlertDialog`.
 */
function Note({
  variant = "default",
  fill = false,
  label,
  action,
  icon = true,
  role,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> &
  VariantProps<typeof noteVariants> & {
    /** Short lead-in, 1–2 words, shown in medium weight. */
    label?: React.ReactNode
    /** One button or link: right-aligned, below the text on narrow screens. */
    action?: React.ReactNode
    /** Show the variant's icon. */
    icon?: boolean
  }) {
  const Icon = ICONS[variant ?? "default"]

  return (
    <div
      data-slot="note"
      data-variant={variant}
      // `alert` interrupts screen readers: right for a new error, wrong for a
      // warning that is on the page from the start. Pass `role="status"` (or
      // `role="note"`) for persistent notices.
      role={
        role ??
        (variant === "error" || variant === "warning" ? "alert" : "status")
      }
      className={cn(noteVariants({ variant, fill }), className)}
      {...props}
    >
      {icon && <Icon aria-hidden="true" />}
      <p className="min-w-0 flex-1">
        {label && <span className="font-medium">{label}: </span>}
        <span className={variant === "default" ? undefined : "text-foreground"}>
          {children}
        </span>
      </p>
      {action && (
        <div
          className={cn(
            "shrink-0 max-sm:basis-full sm:-my-1",
            icon && "max-sm:pl-7"
          )}
        >
          {action}
        </div>
      )}
    </div>
  )
}

export { Note, noteVariants }
