import { useState, type FormEvent } from "react"
import { CreditCardIcon } from "lucide-react"

import {
  cardTypes,
  employmentStatuses,
  type CardRequest,
  type CardRequestInput,
  type CardType,
  type EmploymentStatus,
} from "@/card-requests/types"
import type { PageLink } from "@/components/layout/toolbar"
import { FieldRow, FormCard, FormSection } from "@/components/shared/form-card"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import {
  platforms,
  type CustomerSummary,
  type Platform,
} from "@/customers/types"
import {
  focusFirstError,
  getText,
  parseNumber,
  type FieldErrors,
} from "@/lib/form"
import {
  CustomerSection,
  readCustomer,
} from "@/pages/customers/customer-section"

/** Creates a request, or edits `initial`. */
export function CardRequestForm({
  initial,
  pending,
  onSubmit,
  ...labels
}: {
  initial?: CardRequest
  cancelLink: Pick<PageLink, "to" | "state">
  submitLabel: string
  pendingLabel: string
  pending: boolean
  onSubmit: (input: CardRequestInput) => void
}) {
  const [customer, setCustomer] = useState<CustomerSummary | null>(
    initial?.customerId
      ? {
          id: initial.customerId,
          name: initial.customerName,
          phone: initial.phone,
        }
      : null
  )
  const [errors, setErrors] = useState<
    FieldErrors<"customerName" | "phone" | "cardType" | "monthlyIncome">
  >({})

  function chooseCustomer(next: CustomerSummary | null) {
    setCustomer(next)
    setErrors({ ...errors, customerName: undefined, phone: undefined })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const data = new FormData(event.currentTarget)
    const { details, errors: customerErrors } = readCustomer(data, customer)
    const cardType = getText(data, "cardType")
    const monthlyIncome = parseNumber(getText(data, "monthlyIncome"))

    const nextErrors = {
      ...customerErrors,
      cardType: cardType ? undefined : "Choose a card type",
      monthlyIncome: monthlyIncome === null ? "Enter an amount" : undefined,
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return
    if (monthlyIncome === null) return

    onSubmit({
      ...details,
      cardType: cardType as CardType,
      monthlyIncome,
      employmentStatus: getText(data, "employmentStatus") as EmploymentStatus,
      platform: getText(data, "platform") as Platform,
    })
  }

  return (
    <FormCard
      {...labels}
      errors={errors}
      pending={pending}
      onSubmit={handleSubmit}
    >
      <CustomerSection
        customer={customer}
        onChange={chooseCustomer}
        initial={initial}
        errors={errors}
      />
      <FormSection icon={CreditCardIcon} title="Card request">
        <FieldRow>
          <SelectField
            id="cardType"
            label="Card type"
            options={cardTypes}
            placeholder="Select card type"
            defaultValue={initial?.cardType}
            error={errors.cardType}
          />
          <TextField
            id="monthlyIncome"
            label="Monthly income"
            unit="$"
            inputMode="decimal"
            placeholder="0"
            autoComplete="off"
            defaultValue={initial?.monthlyIncome.toLocaleString("en-US")}
            error={errors.monthlyIncome}
          />
          <SelectField
            id="employmentStatus"
            label="Employment status"
            options={employmentStatuses}
            defaultValue={initial?.employmentStatus ?? "Employed"}
          />
          <SelectField
            id="platform"
            label="Platform"
            options={platforms}
            defaultValue={initial?.platform ?? "Web"}
          />
        </FieldRow>
      </FormSection>
    </FormCard>
  )
}
