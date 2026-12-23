"use client"

import { BotIcon, CheckIcon, CopyIcon } from "lucide-react"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/** Copies `value` and confirms with a check for 1.5s. */
function CopyButton({
  value,
  label = "Copy",
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  value: string
  /** Accessible name; also the tooltip. */
  label?: string
}) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <Button
      data-slot="copy-button"
      variant="ghost"
      size="icon-sm"
      aria-label={copied ? "Copied" : label}
      title={label}
      className={cn("text-muted-foreground hover:text-foreground", className)}
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => setCopied(true))
      }}
      {...props}
    >
      {copied ? <CheckIcon /> : <CopyIcon />}
    </Button>
  )
}

/**
 * A command or short code to copy, in Geist Mono: install commands, CLI
 * calls, ids. Each line gets a `$` prompt unless `prompt={false}`.
 *
 * Pass `agentPrompt` to add a "Copy for agent" button that copies a fuller,
 * self-contained instruction for a coding agent (what to run, where, and what
 * to check afterwards). For multi-line source code use `code-block`.
 */
function Snippet({
  text,
  prompt = true,
  agentPrompt,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  /** One command, or several (one per line). */
  text: string | string[]
  /** Show a `$` before each line. */
  prompt?: boolean
  /** Instruction a coding agent can act on; adds a "Copy for agent" button. */
  agentPrompt?: string
}) {
  const lines = Array.isArray(text) ? text : [text]

  return (
    <div
      data-slot="snippet"
      className={cn(
        "bg-surface-subtle shadow-border flex items-start gap-2 rounded-lg py-1.5 pr-1.5 pl-3",
        className
      )}
      {...props}
    >
      <pre className="text-copy-13-mono text-foreground min-w-0 flex-1 overflow-x-auto py-1">
        {lines.map((line, index) => (
          <code key={index} className="block whitespace-pre">
            {prompt && (
              <span
                aria-hidden="true"
                className="text-muted-foreground select-none"
              >
                ${" "}
              </span>
            )}
            {line}
          </code>
        ))}
      </pre>
      <div className="flex shrink-0 items-center gap-1">
        {agentPrompt && <AgentCopyButton value={agentPrompt} />}
        <CopyButton value={lines.join("\n")} label="Copy command" />
      </div>
    </div>
  )
}

function AgentCopyButton({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false)

  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 1500)
    return () => clearTimeout(timeout)
  }, [copied])

  return (
    <Button
      data-slot="snippet-agent"
      variant="ghost"
      size="sm"
      className="text-muted-foreground hover:text-foreground"
      onClick={() => {
        void navigator.clipboard.writeText(value).then(() => setCopied(true))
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

export { CopyButton, Snippet }
