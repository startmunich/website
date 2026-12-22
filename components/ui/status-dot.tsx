import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"

import { cn } from "@/lib/utils"

const statusDotVariants = cva(
  "relative inline-flex size-2 shrink-0 rounded-full",
  {
    variants: {
      status: {
        neutral: "bg-muted-foreground",
        pending: "bg-warning",
        success: "bg-success",
        warning: "bg-warning",
        error: "bg-destructive",
        info: "bg-info",
      },
    },
    defaultVariants: { status: "neutral" },
  }
)

/**
 * A small coloured dot with an optional sentence-case label: live status of a
 * process, a service, an application window or an intake.
 *
 * Only `pending` animates (a soft pulse, off with reduced motion); finished
 * states are still. Colour never stands alone: pass `label`, or put the dot
 * next to text that names the state (then it is `aria-hidden`). For an
 * enumerated property that is not a live status, use `Badge`.
 */
function StatusDot({
  status,
  label,
  className,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof statusDotVariants> & {
    /** Visible state name, sentence case: "Ready", "Applications open". */
    label?: React.ReactNode
  }) {
  return (
    <span
      data-slot="status-dot"
      data-status={status ?? "neutral"}
      className={cn(
        "text-label-14 text-foreground inline-flex items-center gap-2",
        className
      )}
      {...props}
    >
      <span aria-hidden="true" className={statusDotVariants({ status })}>
        {status === "pending" && (
          <span className="absolute inset-0 animate-pulse rounded-full bg-inherit motion-reduce:animate-none" />
        )}
      </span>
      {label}
    </span>
  )
}

export { StatusDot, statusDotVariants }
