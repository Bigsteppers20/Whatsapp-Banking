import { useState, type FormEvent } from "react"
import { useLocation, useNavigate } from "react-router"
import { FlagIcon } from "lucide-react"

import { severities, type Severity } from "@/complaints/types"
import { useCreateComplaint } from "@/complaints/use-complaints"
import { PortalPage } from "@/components/layout/portal-page"
import { FieldRow, FormCard, FormSection } from "@/components/shared/form-card"
import { SelectField } from "@/components/shared/select-field"
import { TextAreaField } from "@/components/shared/text-field"
import type { CustomerSummary } from "@/customers/types"
import { getListLink } from "@/hooks/use-list-params"
import { focusFirstError, getText, type FieldErrors } from "@/lib/form"
import {
  CustomerSection,
  readCustomer,
} from "@/pages/customers/customer-section"

export function CreateComplaintPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const listLink = getListLink("/complaints", state)
  const mutation = useCreateComplaint()
  const [customer, setCustomer] = useState<CustomerSummary | null>(null)
  const [errors, setErrors] = useState<
    FieldErrors<"customerName" | "phone" | "description">
  >({})

  function chooseCustomer(next: CustomerSummary | null) {
    setCustomer(next)
    setErrors(({ description }) => ({ description }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const data = new FormData(event.currentTarget)
    const { details, errors: customerErrors } = readCustomer(data, customer)
    const description = getText(data, "description")

    const nextErrors = {
      ...customerErrors,
      description: description ? undefined : "Describe the complaint",
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    mutation.mutate(
      {
        ...details,
        severity: getText(data, "severity") as Severity,
        description,
      },
      { onSuccess: () => void navigate("/complaints", { replace: true }) }
    )
  }

  return (
    <PortalPage
      title="Create new complaint"
      parents={[{ label: "Complaints", ...listLink }]}
    >
      <FormCard
        errors={errors}
        cancelLink={listLink}
        submitLabel="Create complaint"
        pendingLabel="Creating"
        pending={mutation.isPending}
        onSubmit={handleSubmit}
      >
        <CustomerSection
          customer={customer}
          onChange={chooseCustomer}
          errors={errors}
        />
        <FormSection icon={FlagIcon} title="Complaint">
          <FieldRow>
            <SelectField
              id="severity"
              label="Severity"
              options={severities}
              defaultValue="Medium"
            />
          </FieldRow>
          <TextAreaField
            id="description"
            label="Complaint description"
            placeholder="Enter complaint details"
            error={errors.description}
          />
        </FormSection>
      </FormCard>
    </PortalPage>
  )
}
