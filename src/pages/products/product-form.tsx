import { useState, type FormEvent } from "react"
import { PackageIcon } from "lucide-react"

import type { PageLink } from "@/components/layout/toolbar"
import { FieldRow, FormCard, FormSection } from "@/components/shared/form-card"
import { SelectField } from "@/components/shared/select-field"
import { TextField } from "@/components/shared/text-field"
import {
  focusFirstError,
  getText,
  parseNumber,
  type FieldErrors,
} from "@/lib/form"
import { figureIcons } from "@/pages/products/figure-icons"
import {
  productCategories,
  productFigures,
  productTypes,
  type Product,
  type ProductCategory,
  type ProductFigure,
  type ProductInput,
  type ProductType,
} from "@/products/types"

const missingFigure = {
  money: "Enter an amount",
  years: "Enter a number of years",
  age: "Enter an age",
}

/** Creates a product, or edits `initial`. */
export function ProductForm({
  initial,
  pending,
  onSubmit,
  ...labels
}: {
  initial?: Product
  cancelLink: Pick<PageLink, "to" | "state">
  submitLabel: string
  pendingLabel: string
  pending: boolean
  onSubmit: (input: ProductInput) => void
}) {
  const [errors, setErrors] = useState<
    FieldErrors<"name" | "interestRate" | ProductFigure>
  >({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const data = new FormData(event.currentTarget)
    const name = getText(data, "name")
    const interestRate = parseNumber(getText(data, "interestRate"))
    const nextErrors: typeof errors = {
      name: name ? undefined : "Enter a product name",
      interestRate:
        interestRate === null || interestRate > 100
          ? "Enter a rate, like 20"
          : undefined,
    }
    const figures = {} as Record<ProductFigure, number>
    for (const field of productFigures.flatMap(({ fields }) => [...fields])) {
      const value = parseNumber(getText(data, field.name))
      if (value === null) nextErrors[field.name] = missingFigure[field.unit]
      else figures[field.name] = value
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    onSubmit({
      name,
      type: getText(data, "type") as ProductType,
      category: getText(data, "category") as ProductCategory,
      interestRate: interestRate ?? 0,
      ...figures,
    })
  }

  return (
    <FormCard
      {...labels}
      errors={errors}
      pending={pending}
      onSubmit={handleSubmit}
    >
      <FormSection icon={PackageIcon} title="Basic information">
        <FieldRow>
          <TextField
            id="name"
            label="Product name"
            placeholder="Enter product name"
            autoComplete="off"
            defaultValue={initial?.name}
            error={errors.name}
          />
          <SelectField
            id="type"
            label="Product type"
            options={productTypes}
            defaultValue={initial?.type ?? productTypes[0]}
          />
          <SelectField
            id="category"
            label="Category"
            options={productCategories}
            defaultValue={initial?.category ?? productCategories[0]}
          />
          <TextField
            id="interestRate"
            label="Interest rate (%)"
            inputMode="decimal"
            autoComplete="off"
            defaultValue={initial?.interestRate}
            error={errors.interestRate}
          />
        </FieldRow>
      </FormSection>
      {productFigures.map(({ title, fields }) => (
        <FormSection key={title} icon={figureIcons[title]} title={title}>
          <FieldRow>
            {fields.map(({ name, label, unit }) => (
              <TextField
                key={name}
                id={name}
                label={label}
                unit={unit === "money" ? "$" : undefined}
                inputMode="decimal"
                autoComplete="off"
                defaultValue={initial?.[name].toLocaleString("en-US")}
                error={errors[name]}
              />
            ))}
          </FieldRow>
        </FormSection>
      ))}
    </FormCard>
  )
}
