import { cva, type VariantProps } from "class-variance-authority"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
} from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"

const noteVariants = cva(
  "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-copy-14 [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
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
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "role"> &
  VariantProps<typeof noteVariants> & {
    /** Short lead-in, 1–2 words, shown in medium weight. */
    label?: React.ReactNode
    /** One button or link, right-aligned. */
    action?: React.ReactNode
    /** Show the variant's icon. */
    icon?: boolean
  }) {
  const Icon = ICONS[variant ?? "default"]

  return (
    <div
      data-slot="note"
      data-variant={variant}
      role={variant === "error" || variant === "warning" ? "alert" : "status"}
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
      {action && <div className="-my-1 shrink-0">{action}</div>}
    </div>
  )
}

export { Note, noteVariants }
