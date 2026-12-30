import { format, setMonth, startOfMonth } from "date-fns"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { IconButton } from "@/components/shared/icon-button"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

/** `value` is the first day of the chosen month. Later months are off. */
export function MonthPicker({
  value,
  onChange,
}: {
  value: Date
  onChange: (month: Date) => void
}) {
  const thisMonth = startOfMonth(new Date())
  const year = value.getFullYear()

  function changeYear(next: number) {
    const month = new Date(next, value.getMonth())
    onChange(month > thisMonth ? thisMonth : month)
  }

  return (
    <Card
      role="group"
      aria-label="Period"
      className="flex-row flex-wrap items-center gap-x-3 gap-y-1 p-1.5"
    >
      <div className="flex items-center md:border-r md:pr-3">
        <IconButton
          icon={ChevronLeftIcon}
          label="Previous year"
          subject={String(year - 1)}
          onClick={() => changeYear(year - 1)}
        />
        <span aria-live="polite" className="px-1 font-medium tabular-nums">
          {year}
        </span>
        <IconButton
          icon={ChevronRightIcon}
          label="Next year"
          subject={String(year + 1)}
          disabled={year >= thisMonth.getFullYear()}
          onClick={() => changeYear(year + 1)}
        />
      </div>
      <div className="grid min-w-0 grow basis-72 grid-cols-6 gap-1 lg:grid-cols-12">
        {Array.from({ length: 12 }, (_, index) => {
          const month = setMonth(new Date(year, 0), index)
          const isChosen = index === value.getMonth()
          return (
            <Button
              key={index}
              variant={isChosen ? "default" : "ghost"}
              className="px-0"
              aria-label={format(month, "MMMM yyyy")}
              aria-pressed={isChosen}
              disabled={month > thisMonth}
              onClick={() => onChange(month)}
            >
              {format(month, "MMM")}
            </Button>
          )
        })}
      </div>
    </Card>
  )
}
