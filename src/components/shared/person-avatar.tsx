import { cn } from "cn"
import { UserIcon } from "lucide-react"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"

/** Empty for a phone number, which has no initials. */
function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.match(/^\p{L}/u)?.[0].toUpperCase() ?? "")
    .join("")
}

/** Decorative: always show the person's name next to it, or label its button. */
export function PersonAvatar({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <Avatar aria-hidden className={cn("size-9", className)}>
      <AvatarFallback className="bg-primary-tint text-xs font-semibold text-primary-strong">
        {getInitials(name) || <UserIcon className="size-1/2" />}
      </AvatarFallback>
    </Avatar>
  )
}
