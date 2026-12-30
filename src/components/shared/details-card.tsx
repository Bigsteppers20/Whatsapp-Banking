import type { ReactNode } from "react"

import { H4 } from "@/components/typography"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

/** A titled card of `KeyValue` rows. */
export function DetailsCard({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <Card>
      <CardHeader>
        <H4>{title}</H4>
      </CardHeader>
      <CardContent>
        <dl>{children}</dl>
      </CardContent>
    </Card>
  )
}
