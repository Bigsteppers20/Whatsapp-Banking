import type { ReactNode } from "react"

import type { Contact } from "@/chat/types"
import { PersonAvatar } from "@/components/shared/person-avatar"
import { H4 } from "@/components/typography"
import { getCustomerLabel } from "@/customers/types"

/** Whose chat this is, across the top of the panel. */
export function ContactHeader({
  contact,
  children,
}: {
  contact: Contact
  /** Shown on the right. */
  children?: ReactNode
}) {
  const name = getCustomerLabel(contact)

  return (
    <header className="flex items-center gap-3 border-b px-6 py-4">
      <PersonAvatar name={name} />
      <div className="min-w-0 flex-1">
        <H4>{name}</H4>
        {contact.name && (
          <p className="text-sm text-muted-foreground">{contact.phone}</p>
        )}
      </div>
      {children}
    </header>
  )
}
