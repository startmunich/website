import type * as React from "react"

import { cn } from "@/lib/utils"
import { PersonAvatar } from "@/components/ui/person-avatar"
import { type LinkAttributes, SmartLink } from "@/components/ui/smart-link"

export type Person = {
  /** Stable React key; defaults to `name` (set it when names can repeat). */
  id?: string
  name: string
  role?: string
  /** Portrait URL; initials are shown without one. */
  image?: string
  href?: string
  /** Extra link attributes: `data-*` analytics hooks, `onClick`, `target`/`rel`. */
  linkProps?: LinkAttributes
}

export type PeopleGridProps = Omit<React.ComponentProps<"ul">, "children"> & {
  people: Person[]
  columns?: 2 | 3 | 4 | 6
}

/**
 * People as round portraits with name and role: boards, teams, advisors,
 * batches. Two columns on mobile, up to six on desktop.
 *
 * Use it for groups of people the reader may recognise. One featured person
 * with a quote belongs in `quote`; companies belong in `logo-wall`.
 */
function PeopleGrid({
  people,
  columns = 6,
  className,
  ...props
}: PeopleGridProps) {
  return (
    <ul
      data-slot="people-grid"
      className={cn(
        "grid grid-cols-2 gap-x-6 gap-y-10",
        columns >= 3 && "sm:grid-cols-3",
        columns >= 4 && "md:grid-cols-4",
        columns === 6 && "lg:grid-cols-6",
        className
      )}
      {...props}
    >
      {people.map((person) => {
        const body = (
          <>
            <PersonAvatar name={person.name} src={person.image} size="2xl" />
            <div className="flex flex-col gap-0.5">
              <span className="text-label-14 text-foreground font-medium underline-offset-4 group-hover:underline">
                {person.name}
              </span>
              {person.role && (
                <span className="text-label-13 text-muted-foreground">
                  {person.role}
                </span>
              )}
            </div>
          </>
        )
        return (
          <li key={person.id ?? person.name}>
            {person.href ? (
              <SmartLink
                href={person.href}
                external
                {...person.linkProps}
                className="group flex flex-col gap-4"
              >
                {body}
              </SmartLink>
            ) : (
              <div className="flex flex-col gap-4">{body}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export { PeopleGrid }
