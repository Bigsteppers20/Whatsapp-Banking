import { useState, type FormEvent } from "react"

import { FieldRow } from "@/components/shared/form-card"
import { SelectField } from "@/components/shared/select-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { focusFirstError, getText, type FieldErrors } from "@/lib/form"
import { getTimeRangeError } from "@/lib/working-hours"
import type { WorkingDay } from "@/settings/types"
import { useSaveHours } from "@/settings/use-settings"

export function EditHoursForm({
  hours,
  onDone,
}: {
  hours: WorkingDay
  onDone: () => void
}) {
  const [isOpen, setIsOpen] = useState(hours.isOpen)
  const [errors, setErrors] = useState<FieldErrors<"opensAt" | "closesAt">>({})
  const mutation = useSaveHours()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const data = new FormData(event.currentTarget)
    const opensAt = getText(data, "opensAt")
    const closesAt = getText(data, "closesAt")
    // Times on a closed day are only kept for when it opens again.
    const nextErrors: typeof errors = isOpen
      ? {
          opensAt: opensAt ? undefined : "Choose a time",
          closesAt: !closesAt
            ? "Choose a time"
            : opensAt
              ? getTimeRangeError({ opensAt, closesAt })
              : undefined,
        }
      : {}
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    mutation.mutate(
      [
        {
          day: hours.day,
          isOpen,
          opensAt,
          closesAt,
          closureReason: isOpen ? "" : getText(data, "closureReason"),
        },
      ],
      { onSuccess: onDone }
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <TextField
        id="day"
        label="Day"
        defaultValue={hours.day}
        readOnly
        className="bg-muted"
      />
      <FieldRow>
        <TextField
          id="opensAt"
          label="Opening time"
          type="time"
          defaultValue={hours.opensAt}
          error={errors.opensAt}
        />
        <TextField
          id="closesAt"
          label="Closing time"
          type="time"
          defaultValue={hours.closesAt}
          error={errors.closesAt}
        />
      </FieldRow>
      <SelectField
        id="status"
        label="Status"
        options={["Open", "Closed"]}
        defaultValue={hours.isOpen ? "Open" : "Closed"}
        onChange={(status) => setIsOpen(status === "Open")}
      />
      {!isOpen && (
        <TextField
          id="closureReason"
          label="Closure reason"
          placeholder="Why closed on this day?"
          autoComplete="off"
          defaultValue={hours.closureReason}
        />
      )}
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <SubmitButton pending={mutation.isPending} pendingLabel="Updating">
          Update
        </SubmitButton>
      </DialogFooter>
    </form>
  )
}
