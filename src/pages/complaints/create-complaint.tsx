import { useState, type FormEvent, type ReactNode } from "react"
import { Link, useLocation, useNavigate } from "react-router"

import { severities, type Severity } from "@/complaints/types"
import { useCreateComplaint } from "@/complaints/use-complaints"
import { PortalPage } from "@/components/layout/portal-page"
import { PhoneField } from "@/components/shared/phone-field"
import { SelectField } from "@/components/shared/select-field"
import { Banner } from "@/components/shared/status"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextAreaField, TextField } from "@/components/shared/text-field"
import { H4 } from "@/components/typography"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { Customer } from "@/customers/types"
import { getListLink } from "@/hooks/use-list-params"
import { focusFirstError, getText, type FieldErrors } from "@/lib/form"
import { formatPhone, isPhoneNumber } from "@/lib/phone"
import { CustomerPicker } from "@/pages/complaints/customer-picker"

function FormSection({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className="grid gap-4 border-b p-6 md:grid-cols-[12rem_1fr] md:gap-8"
    >
      <H4>{title}</H4>
      <div className="flex flex-col gap-4">{children}</div>
    </section>
  )
}

export function CreateComplaintPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const listLink = getListLink("/complaints", state)
  const mutation = useCreateComplaint()
  const [customer, setCustomer] = useState<Customer | null>(null)
  const [errors, setErrors] = useState<
    FieldErrors<"customerName" | "phone" | "description">
  >({})

  function chooseCustomer(next: Customer | null) {
    setCustomer(next)
    setErrors(({ description }) => ({ description }))
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const data = new FormData(event.currentTarget)
    const customerName = getText(data, "customerName")
    const phone = getText(data, "phone")
    const description = getText(data, "description")

    const nextErrors = {
      customerName: customer || customerName ? undefined : "Enter a name",
      phone:
        customer || isPhoneNumber(phone)
          ? undefined
          : phone
            ? "Enter a full phone number, like 20 000 0000"
            : "Enter a phone number",
      description: description ? undefined : "Describe the complaint",
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    mutation.mutate(
      {
        customerId: customer?.id ?? null,
        customerName: customer ? customer.name : customerName,
        phone: customer
          ? customer.phone
          : formatPhone(getText(data, "phone-code"), phone),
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
      <Card className="py-0">
        <form noValidate onSubmit={handleSubmit}>
          {Object.values(errors).some(Boolean) && (
            <div className="px-6 pt-6">
              <Banner tone="bad">
                Some details are missing or incorrect. Check the fields marked
                below.
              </Banner>
            </div>
          )}
          <FormSection title="Customer">
            <CustomerPicker
              id="customer"
              value={customer}
              onChange={chooseCustomer}
            />
            {/* A chosen customer fills these in, so they cannot disagree. */}
            <div
              key={customer?.id ?? "other"}
              className="grid items-start gap-4 sm:grid-cols-2"
            >
              <TextField
                id="customerName"
                label="Customer name"
                placeholder={customer ? "No name" : "Enter customer name"}
                autoComplete="off"
                defaultValue={customer?.name ?? ""}
                readOnly={customer !== null}
                className="read-only:bg-muted"
                error={errors.customerName}
              />
              {customer ? (
                <TextField
                  id="phone"
                  label="Phone number"
                  defaultValue={customer.phone}
                  readOnly
                  className="bg-muted"
                />
              ) : (
                <PhoneField
                  id="phone"
                  label="Phone number"
                  error={errors.phone}
                />
              )}
            </div>
          </FormSection>
          <FormSection title="Complaint">
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="severity"
                label="Severity"
                options={severities}
                defaultValue="Medium"
              />
            </div>
            <TextAreaField
              id="description"
              label="Complaint description"
              placeholder="Enter complaint details"
              error={errors.description}
            />
          </FormSection>
          <div className="flex justify-end gap-2 px-6 py-4">
            <Link
              {...listLink}
              className={buttonVariants({ variant: "outline" })}
            >
              Cancel
            </Link>
            <SubmitButton pending={mutation.isPending} pendingLabel="Creating">
              Create complaint
            </SubmitButton>
          </div>
        </form>
      </Card>
    </PortalPage>
  )
}
