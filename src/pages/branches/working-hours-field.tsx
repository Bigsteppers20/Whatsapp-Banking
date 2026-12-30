import { useState } from "react"
import { CircleCheckIcon, ClockIcon } from "lucide-react"

import { Banner } from "@/components/shared/status"
import { FieldMessage } from "@/components/shared/text-field"
import { TimeRangeFields } from "@/components/shared/time-range-fields"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { FieldTitle } from "@/components/ui/field"
import { getTimeRangeError, weekdays, type DayHours } from "@/lib/working-hours"

const defaultHours: DayHours[] = weekdays.map((day) => ({
  day,
  isOpen: day !== "Sunday",
  opensAt: "09:00",
  closesAt: day === "Saturday" ? "13:00" : "17:00",
}))

/** Opens a dialog to set a new branch's hours. Null until they are set. */
export function WorkingHoursField({
  id,
  value,
  onChange,
  error,
}: {
  id: string
  value: DayHours[] | null
  onChange: (hours: DayHours[]) => void
  error?: string
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(defaultHours)
  const [showErrors, setShowErrors] = useState(false)
  const errorId = `${id}-error`

  const getDayError = (hours: DayHours) =>
    hours.isOpen ? getTimeRangeError(hours) : undefined

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setDraft(value ?? defaultHours)
      setShowErrors(false)
    }
    setOpen(nextOpen)
  }

  function save() {
    const wrong = draft.find(getDayError)
    if (wrong) {
      setShowErrors(true)
      document.getElementById(`${id}-${wrong.day}`)?.focus()
      return
    }
    onChange(draft)
    setOpen(false)
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <FieldTitle>Working hours</FieldTitle>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogTrigger
          render={
            <Button
              id={id}
              variant="outline"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
            />
          }
        >
          <ClockIcon aria-hidden />
          {value ? "Change branch working hours" : "Set branch working hours"}
        </DialogTrigger>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Working hours</DialogTitle>
          </DialogHeader>
          <ul className="flex flex-col gap-3">
            {draft.map((hours) => (
              <li
                key={hours.day}
                className="flex min-h-9 flex-wrap items-center justify-between gap-x-4 gap-y-1"
              >
                <span className="font-medium">{hours.day}</span>
                {hours.isOpen ? (
                  <TimeRangeFields
                    id={`${id}-${hours.day}`}
                    label={hours.day}
                    value={hours}
                    error={showErrors ? getDayError(hours) : undefined}
                    onChange={(range) =>
                      setDraft(
                        draft.map((item) =>
                          item.day === hours.day ? { ...item, ...range } : item
                        )
                      )
                    }
                  />
                ) : (
                  <span className="text-muted-foreground">Closed</span>
                )}
              </li>
            ))}
          </ul>
          <Banner tone="warn">Branch will be closed on public holidays</Banner>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button onClick={save}>Save hours</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {error ? (
        <FieldMessage id={errorId} message={error} />
      ) : (
        value && (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CircleCheckIcon aria-hidden className="size-4 text-ok" />
            Working hours are set
          </p>
        )
      )}
    </div>
  )
}
