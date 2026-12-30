import type { ReactNode } from "react"
import { InfoIcon } from "lucide-react"
import { Link, type LinkProps } from "react-router"

import type { Contact } from "@/chat/types"
import { PersonAvatar } from "@/components/shared/person-avatar"
import { H4 } from "@/components/typography"
import { getCustomerLabel } from "@/customers/types"

/** Whose chat this is, across the top of the panel. */
export function ContactHeader({
  contact,
  detailsLink,
  children,
}: {
  contact: Contact
  /** Makes the whole header open the contact details. */
  detailsLink?: Pick<LinkProps, "to" | "state">
  /** Shown on the right. */
  children?: ReactNode
}) {
  const name = getCustomerLabel(contact)

  return (
    <header className="relative flex items-center gap-3 border-b px-6 py-4 has-[a:hover]:bg-muted">
      <PersonAvatar name={name} />
      <div className="min-w-0 flex-1">
        <H4>
          {detailsLink ? (
            <Link
              className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset"
              {...detailsLink}
            >
              {name}
              <span className="sr-only">, contact details</span>
            </Link>
          ) : (
            name
          )}
        </H4>
        {contact.name && (
          <p className="text-sm text-muted-foreground">{contact.phone}</p>
        )}
      </div>
      {children}
      {detailsLink && (
        <InfoIcon aria-hidden className="size-5 text-muted-foreground" />
      )}
    </header>
  )
}
