import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

import { SectionHeader } from "@/components/shared/section-header"
import { Card, CardContent } from "@/components/ui/card"

/** A titled card of `KeyValue` rows. */
export function DetailsCard({
  icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <Card>
      <SectionHeader icon={icon} title={title} />
      <CardContent>
        <dl>{children}</dl>
      </CardContent>
    </Card>
  )
}
