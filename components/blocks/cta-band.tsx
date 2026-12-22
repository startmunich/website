"use client"

import { ArrowUpRightIcon, BotIcon, CheckIcon } from "lucide-react"
import Link from "next/link"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Button, buttonVariants } from "@/components/ui/button"

export type CtaBandAction = {
  label: string
  href: string
  external?: boolean
}

export type CtaBandProps = Omit<React.ComponentProps<"section">, "title"> & {
  /** ≤ 6 words: "Build what's next with us". */
  title: React.ReactNode
  description?: React.ReactNode
  /** The first is the pink action. */
  actions?: CtaBandAction[]
  /**
   * A self-contained brief for a coding agent (what this is, links to
   * llms.txt, how to apply). Adds a "Copy for agent" pill.
   */
  agentPrompt?: string
}

function AgentPill({ prompt }: { prompt: string }) {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <Button
      variant="outline"
      size="xl"
      className="rounded-full"
      onClick={() => {
        void navigator.clipboard.writeText(prompt).then(() => setCopied(true))
      }}
    >
      {copied ? (
        <CheckIcon data-icon="inline-start" />
      ) : (
        <BotIcon data-icon="inline-start" />
      )}
      {copied ? "Copied" : "Copy for agent"}
    </Button>
  )
}

/**
 * The closing call to action before the footer: a centred short heading, an
 * optional line, up to two pill actions and an optional "Copy for agent" pill
 * that copies a brief for coding agents.
 *
 * Use it once, at the end of a page. Mid-page prompts belong in a section's
 * own actions, not in another band.
 */
function CtaBand({
  title,
  description,
  actions = [],
  agentPrompt,
  className,
  ...props
}: CtaBandProps) {
  return (
    <section
      data-slot="cta-band"
      className={cn("border-t", className)}
      {...props}
    >
      <div className="page-container flex flex-col items-center gap-6 py-24 text-center md:py-36">
        <h2 className="text-display-40 text-foreground md:text-display-56 max-w-[16ch]">
          {title}
        </h2>
        {description && (
          <p className="text-copy-18 text-muted-foreground max-w-[48ch]">
            {description}
          </p>
        )}
        <div className="mt-4 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {actions.map((action, index) => {
            const className = cn(
              buttonVariants({
                variant: index === 0 ? "default" : "outline",
                size: "xl",
              }),
              "rounded-full"
            )
            return action.external ? (
              <a
                key={`${action.label}-${action.href}`}
                href={action.href}
                target="_blank"
                rel="noreferrer"
                className={className}
              >
                {action.label}
                <ArrowUpRightIcon data-icon="inline-end" />
              </a>
            ) : (
              <Link
                key={`${action.label}-${action.href}`}
                href={action.href}
                className={className}
              >
                {action.label}
              </Link>
            )
          })}
          {agentPrompt && <AgentPill prompt={agentPrompt} />}
        </div>
      </div>
    </section>
  )
}

export { CtaBand }
