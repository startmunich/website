import { CheckIcon } from "lucide-react"
import type * as React from "react"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type Plan = {
  name: string
  /** The headline value: a price, "Free", "Invite only". */
  value: string
  /** Small suffix after the value: "/ semester". */
  suffix?: string
  /** One line: who it is for. */
  pitch: string
  /** Lead-in above the list, e.g. "Everything in Member, plus:". */
  featuresLabel?: string
  features: string[]
  action: {
    label: string
    href: string
    external?: boolean
    /** Extra link attributes: `data-*` analytics hooks, `onClick`, `prefetch`, `target`/`rel`. */
    linkProps?: LinkAttributes
  }
  /** The recommended plan: a 2px pink top rule and the page's pink action. */
  highlighted?: boolean
}

export type PlanComparisonProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  plans: Plan[]
}

/**
 * Two to four plans, tiers or paths side by side in one bordered block split
 * by hairlines (not floating cards): name, big value, pitch, feature list,
 * one action each. The `highlighted` plan gets a pink top rule and the only
 * pink button.
 *
 * Use it for partnership tiers or membership paths. Comparing many attributes
 * row by row needs a `table` instead.
 */
function PlanComparison({ plans, className, ...props }: PlanComparisonProps) {
  return (
    <div
      data-slot="plan-comparison"
      className={cn(
        "grid-ruled grid-cols-1",
        plans.length === 2 && "md:grid-cols-2",
        plans.length === 3 && "md:grid-cols-3",
        plans.length >= 4 && "md:grid-cols-2 lg:grid-cols-4",
        className
      )}
      {...props}
    >
      {plans.map((plan) => (
        <div
          key={plan.name}
          className={cn(
            "relative flex flex-col gap-8 p-6 md:p-8",
            plan.highlighted &&
              "before:bg-primary before:absolute before:inset-x-0 before:-top-px before:h-0.5"
          )}
        >
          <div className="flex flex-col gap-4">
            <h3 className="text-label-14 text-foreground font-medium">
              {plan.name}
            </h3>
            <p className="flex items-baseline gap-1.5">
              <span className="text-display-48 text-foreground tabular-nums">
                {plan.value}
              </span>
              {plan.suffix && (
                <span className="text-label-14 text-muted-foreground">
                  {plan.suffix}
                </span>
              )}
            </p>
            <p className="text-copy-14 text-muted-foreground">{plan.pitch}</p>
          </div>
          <div className="flex flex-1 flex-col gap-4 border-t pt-6">
            {plan.featuresLabel && (
              <p className="text-label-14 text-muted-foreground">
                {plan.featuresLabel}
              </p>
            )}
            <ul className="flex flex-col gap-3">
              {plan.features.map((feature) => (
                <li
                  key={feature}
                  className="text-copy-14 text-foreground flex items-start gap-2.5"
                >
                  <CheckIcon
                    aria-hidden="true"
                    className="text-muted-foreground mt-0.5 size-4 shrink-0"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
          <SmartLink
            href={plan.action.href}
            external={plan.action.external}
            {...plan.action.linkProps}
            className={cn(
              buttonVariants({
                variant: plan.highlighted ? "default" : "outline",
                size: "xl",
              }),
              "w-full rounded-full"
            )}
          >
            {plan.action.label}
          </SmartLink>
        </div>
      ))}
    </div>
  )
}

export { PlanComparison }
