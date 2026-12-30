import { FieldRow, FormSection } from "@/components/shared/form-card"
import { PhoneField } from "@/components/shared/phone-field"
import { TextField } from "@/components/shared/text-field"
import type { CustomerSummary } from "@/customers/types"
import { getText, type FieldErrors } from "@/lib/form"
import { formatPhone, isPhoneNumber } from "@/lib/phone"
import { CustomerPicker } from "@/pages/customers/customer-picker"
import { UserIcon } from "lucide-react"

/** Who a new record is for. The id is null when they are not a customer. */
export type CustomerDetails = {
  customerId: string | null
  customerName: string | null
  phone: string
}

type CustomerErrors = FieldErrors<"customerName" | "phone">

/** Reads and checks what `CustomerSection` added to the form. */
export function readCustomer(
  data: FormData,
  customer: CustomerSummary | null
): { details: CustomerDetails; errors: CustomerErrors } {
  if (customer) {
    const { id, name, phone } = customer
    return {
      details: { customerId: id, customerName: name, phone },
      errors: {},
    }
  }

  const customerName = getText(data, "customerName")
  const phone = getText(data, "phone")
  return {
    details: {
      customerId: null,
      customerName,
      phone: formatPhone(getText(data, "phone-code"), phone),
    },
    errors: {
      customerName: customerName ? undefined : "Enter a name",
      phone: isPhoneNumber(phone)
        ? undefined
        : phone
          ? "Enter a full phone number, like 20 000 0000"
          : "Enter a phone number",
    },
  }
}

/** Picks a customer, or takes the name and phone of someone who is not one. */
export function CustomerSection({
  customer,
  onChange,
  initial,
  errors,
}: {
  customer: CustomerSummary | null
  onChange: (customer: CustomerSummary | null) => void
  /** What the name and phone start as, when editing. */
  initial?: CustomerDetails
  errors: CustomerErrors
}) {
  // Someone who was picked and then cleared must not stay in the fields.
  const other = initial?.customerId === null ? initial : undefined

  return (
    <FormSection icon={UserIcon} title="Customer">
      <CustomerPicker id="customer" value={customer} onChange={onChange} />
      {/* A chosen customer fills these in, so they cannot disagree. */}
      <FieldRow key={customer?.id ?? "other"}>
        <TextField
          id="customerName"
          label="Customer name"
          placeholder={customer ? "No name" : "Enter customer name"}
          autoComplete="off"
          defaultValue={(customer ? customer.name : other?.customerName) ?? ""}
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
            defaultValue={other?.phone}
            error={errors.phone}
          />
        )}
      </FieldRow>
    </FormSection>
  )
}
