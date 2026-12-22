import type * as React from "react"

import { cn } from "@/lib/utils"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

export type FaqItem = {
  question: string
  answer: React.ReactNode
}

export type FaqProps = Omit<React.ComponentProps<"section">, "title"> & {
  title?: React.ReactNode
  description?: React.ReactNode
  items: FaqItem[]
}

/**
 * Frequently asked questions: heading on the left, an accordion on the right
 * (stacked on mobile). Answers are one short paragraph, with a link when the
 * full answer lives elsewhere.
 *
 * Use it near the end of apply and partner pages. Not for content every
 * reader needs: put that in the page itself.
 */
function Faq({
  title = "Frequently asked questions",
  description,
  items,
  className,
  ...props
}: FaqProps) {
  return (
    <section data-slot="faq" className={cn("section-y", className)} {...props}>
      <div className="page-container grid-page gap-y-10">
        <div className="col-span-full flex flex-col gap-4 lg:col-span-4">
          <h2 className="text-display-32 text-foreground md:text-display-40">
            {title}
          </h2>
          {description && (
            <p className="text-copy-16 text-muted-foreground">{description}</p>
          )}
        </div>
        <Accordion className="col-span-full border-t lg:col-span-7 lg:col-start-6">
          {items.map((item) => (
            <AccordionItem
              key={item.question}
              value={item.question}
              className="border-b"
            >
              <AccordionTrigger className="py-5 hover:no-underline">
                <span className="text-label-16 text-foreground font-medium">
                  {item.question}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6">
                <div className="text-copy-16 text-muted-foreground max-w-[60ch]">
                  {item.answer}
                </div>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}

export { Faq }
