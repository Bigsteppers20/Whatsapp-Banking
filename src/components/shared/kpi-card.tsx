import { Link } from "react-router"

import { Card, CardContent } from "@/components/ui/card"

/** One number that matters. With `to`, the whole card is a link. */
export function KpiCard({
  label,
  value,
  description,
  to,
}: {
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
        <h2 className="text-sm font-medium">
          {to ? (
            <Link to={to} className="outline-none after:absolute after:inset-0">
              {label}
            </Link>
          ) : (
            label
          )}
        </h2>
        <p className="text-3xl font-semibold tabular-nums">
          {value.toLocaleString("en")}
        </p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}
