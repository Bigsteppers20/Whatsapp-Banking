import type { LinkProps } from "react-router"

import { PersonAvatar } from "@/components/shared/person-avatar"
import { TextLink } from "@/components/shared/text-link"

/** A person in a table: initials, name, and the phone below it if given. */
export function PersonCell({
  name,
  phone,
  link,
}: {
  name: string | null
  phone?: string
  /** Makes the name a link. */
  link?: Pick<LinkProps, "to" | "state">
}) {
  const label = name ?? (
    <span className="font-normal text-muted-foreground">No name</span>
  )

  return (
    <div className="flex items-center gap-3">
      <PersonAvatar name={name ?? ""} className="size-8" />
      <div className="min-w-0">
        {link ? <TextLink {...link}>{label}</TextLink> : label}
        {phone && (
          <p className="text-xs font-normal text-muted-foreground tabular-nums">
            {phone}
          </p>
        )}
      </div>
    </div>
  )
}
