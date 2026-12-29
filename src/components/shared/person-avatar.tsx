import { cn } from "cn"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"

const tones = [
  "bg-avatar-a1 text-avatar-a1-text",
  "bg-avatar-a2 text-avatar-a2-text",
  "bg-avatar-a3 text-avatar-a3-text",
  "bg-avatar-a4 text-avatar-a4-text",
  "bg-avatar-a5 text-avatar-a5-text",
  "bg-avatar-a6 text-avatar-a6-text",
]

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("")
}

/** The same name always gets the same tone. */
function getTone(name: string) {
  let sum = 0
  for (const character of name) sum += character.codePointAt(0) ?? 0
  return tones[sum % tones.length]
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
    <Avatar aria-hidden className={cn("size-9 after:hidden", className)}>
      <AvatarFallback className={cn("text-xs font-semibold", getTone(name))}>
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
