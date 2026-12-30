import type { LucideIcon } from "lucide-react"
import { Link } from "react-router"

import { IconTile } from "@/components/shared/icon-tile"
import { Card, CardContent } from "@/components/ui/card"

/** One number that matters. With `to`, the whole card is a link. */
export function KpiCard({
  icon,
  label,
  value,
  description,
  to,
}: {
  icon: LucideIcon
  label: string
  value: number
  description: string
  to?: string
}) {
  return (
    <Card
      className={
        to &&
        "relative transition-colors has-focus-visible:ring-2 has-focus-visible:ring-ring has-[a:hover]:bg-muted"
      }
    >
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <IconTile icon={icon} />
          <h2 className="font-medium">
            {to ? (
              <Link
                to={to}
                className="outline-none after:absolute after:inset-0"
              >
                {label}
              </Link>
            ) : (
              label
            )}
          </h2>
        </div>
        <p className="mt-2 text-4xl font-semibold tracking-tight tabular-nums">
          {value.toLocaleString("en")}
        </p>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}
