import type { LucideIcon } from "lucide-react"

import { IconTile } from "@/components/shared/icon-tile"
import { H4, Muted } from "@/components/typography"
import { CardHeader } from "@/components/ui/card"

/** The top of a card: an icon and what the card is about. */
export function SectionHeader({
  icon,
  title,
  description,
}: {
  icon: LucideIcon
  title: string
  /** One sentence, under the title. */
  description?: string
}) {
  return (
    <CardHeader className="flex items-center gap-3">
      <IconTile icon={icon} />
      <div className="min-w-0">
        <H4>{title}</H4>
        {description && <Muted>{description}</Muted>}
      </div>
    </CardHeader>
  )
}
