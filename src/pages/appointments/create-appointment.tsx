import { useState, type FormEvent } from "react"
import { useLocation, useNavigate } from "react-router"
import { CalendarIcon } from "lucide-react"

import { appointmentTypes, type AppointmentType } from "@/appointments/types"
import { useCreateAppointment } from "@/appointments/use-appointments"
import { PortalPage } from "@/components/layout/portal-page"
import { FieldRow, FormCard, FormSection } from "@/components/shared/form-card"
import { SelectField } from "@/components/shared/select-field"
import { TextAreaField, TextField } from "@/components/shared/text-field"
import type { CustomerSummary } from "@/customers/types"
import { getListLink } from "@/hooks/use-list-params"
import { focusFirstError, getText, type FieldErrors } from "@/lib/form"
import {
  CustomerSection,
  readCustomer,
} from "@/pages/customers/customer-section"

export function CreateAppointmentPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const listLink = getListLink("/appointments", state)
  const mutation = useCreateAppointment()
  const [customer, setCustomer] = useState<CustomerSummary | null>(null)
  const [errors, setErrors] = useState<
    FieldErrors<"customerName" | "phone" | "date" | "time" | "purpose">
  >({})

  function chooseCustomer(next: CustomerSummary | null) {
    setCustomer(next)
    setErrors({ ...errors, customerName: undefined, phone: undefined })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const data = new FormData(event.currentTarget)
    const { details, errors: customerErrors } = readCustomer(data, customer)
    const date = getText(data, "date")
    const time = getText(data, "time")
    const purpose = getText(data, "purpose")
    const startsAt = new Date(`${date}T${time}`)

    const nextErrors = {
      ...customerErrors,
      date: !date
        ? "Choose a date"
        : time && startsAt <= new Date()
          ? "Choose a date and time that have not passed"
          : undefined,
      time: time ? undefined : "Choose a time",
      purpose: purpose ? undefined : "Enter the purpose",
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    mutation.mutate(
      {
        ...details,
        startsAt: startsAt.toISOString(),
        type: getText(data, "type") as AppointmentType,
        platform: null,
        purpose,
        notes: getText(data, "notes"),
      },
      { onSuccess: () => void navigate("/appointments", { replace: true }) }
    )
  }

  return (
    <PortalPage
      title="Schedule new appointment"
      parents={[{ label: "Appointments", ...listLink }]}
    >
      <FormCard
        errors={errors}
        cancelLink={listLink}
        submitLabel="Schedule appointment"
        pendingLabel="Scheduling"
        pending={mutation.isPending}
        onSubmit={handleSubmit}
      >
        <CustomerSection
          customer={customer}
          onChange={chooseCustomer}
          errors={errors}
        />
        <FormSection icon={CalendarIcon} title="Appointment">
          <FieldRow>
            <TextField
              id="date"
              label="Appointment date"
              type="date"
              error={errors.date}
            />
            <TextField
              id="time"
              label="Appointment time"
              type="time"
              error={errors.time}
            />
          </FieldRow>
          <SelectField
            id="type"
            label="Appointment type"
            options={appointmentTypes}
            defaultValue={appointmentTypes[0]}
          />
          <FieldRow>
            <TextAreaField
              id="purpose"
              label="Purpose"
              placeholder="Enter purpose of appointment"
              error={errors.purpose}
            />
            <TextAreaField
              id="notes"
              label="Additional notes"
              placeholder="Enter any additional notes (optional)"
            />
          </FieldRow>
        </FormSection>
      </FormCard>
    </PortalPage>
  )
}
