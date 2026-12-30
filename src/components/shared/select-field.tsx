import { FieldMessage } from "@/components/shared/text-field"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/** A choice in a form. Without a `defaultValue` it starts with nothing chosen. */
export function SelectField({
  id,
  label,
  options,
  defaultValue,
  placeholder,
  error,
  onChange,
}: {
  id: string
  label: string
  options: readonly string[]
  defaultValue?: string
  placeholder?: string
  error?: string
  /** For when something else on the form depends on the choice. */
  onChange?: (value: string) => void
}) {
  const errorId = `${id}-error`

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Select
        id={id}
        name={id}
        defaultValue={defaultValue}
        onValueChange={(next) => next !== null && onChange?.(next)}
      >
        <SelectTrigger
          className="w-full"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="start">
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldMessage id={errorId} message={error} />}
    </Field>
  )
}
