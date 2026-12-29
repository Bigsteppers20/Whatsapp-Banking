import { useState, type FormEvent } from "react"

import {
  complaintStatuses,
  severities,
  type Complaint,
  type ComplaintStatus,
  type Severity,
} from "@/complaints/types"
import { useUpdateComplaint } from "@/complaints/use-complaints"
import { SelectField } from "@/components/shared/select-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextAreaField, TextField } from "@/components/shared/text-field"
import { Muted } from "@/components/typography"
import { Button } from "@/components/ui/button"
import { DialogClose, DialogFooter } from "@/components/ui/dialog"
import { formatTime, toDateInput } from "@/lib/format"
import { focusFirstError, getText, type FieldErrors } from "@/lib/form"

export function UpdateComplaintForm({
  complaint,
  onDone,
}: {
  complaint: Complaint
  onDone: () => void
}) {
  // The form keeps the values it opened with if the complaint reloads.
  const [initial] = useState(complaint)
  const [errors, setErrors] = useState<
    FieldErrors<"date" | "time" | "description" | "resolutionNotes">
  >({})
  const mutation = useUpdateComplaint(complaint.id)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const data = new FormData(event.currentTarget)
    const date = getText(data, "date")
    const time = getText(data, "time")
    const description = getText(data, "description")
    const status = getText(data, "status") as ComplaintStatus
    const resolutionNotes = getText(data, "resolutionNotes")
    const createdAt = new Date(`${date}T${time}`)

    const nextErrors = {
      date: !date
        ? "Enter a date"
        : time && createdAt > new Date()
          ? "Enter a date and time that have passed"
          : undefined,
      time: time ? undefined : "Enter a time",
      description: description ? undefined : "Describe the complaint",
      resolutionNotes:
        status === "Resolved" && !resolutionNotes
          ? "Enter notes to mark this complaint as resolved"
          : undefined,
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    mutation.mutate(
      {
        createdAt: createdAt.toISOString(),
        description,
        severity: getText(data, "severity") as Severity,
        status,
        resolutionNotes,
      },
      { onSuccess: onDone }
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Muted>
        Complaint ID: <span className="font-mono text-xs">{complaint.id}</span>
      </Muted>
      <div className="grid items-start gap-4 sm:grid-cols-2">
        <TextField
          id="date"
          label="Date"
          type="date"
          defaultValue={toDateInput(initial.createdAt)}
          error={errors.date}
        />
        <TextField
          id="time"
          label="Time"
          type="time"
          defaultValue={formatTime(initial.createdAt)}
          error={errors.time}
        />
      </div>
      <TextAreaField
        id="description"
        label="Description"
        placeholder="Enter complaint description"
        defaultValue={initial.description}
        error={errors.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          id="severity"
          label="Severity"
          options={severities}
          defaultValue={initial.severity}
        />
        <SelectField
          id="status"
          label="Status"
          options={complaintStatuses}
          defaultValue={initial.status}
        />
      </div>
      <TextAreaField
        id="resolutionNotes"
        label="Resolution notes"
        placeholder="Enter resolution details"
        defaultValue={initial.resolutionNotes}
        error={errors.resolutionNotes}
      />
      <DialogFooter>
        <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
        <SubmitButton pending={mutation.isPending} pendingLabel="Updating">
          Update status
        </SubmitButton>
      </DialogFooter>
    </form>
  )
}
