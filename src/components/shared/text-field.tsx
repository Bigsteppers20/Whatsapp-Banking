import type { ComponentProps } from "react"
import { CircleAlertIcon } from "lucide-react"

import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Textarea } from "@/components/ui/textarea"

export function FieldMessage({ id, message }: { id: string; message: string }) {
  return (
    <FieldError id={id} className="flex items-start gap-1.5">
      <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </FieldError>
  )
}

/** Names the error, or else the hint, that belongs to a field. */
function getDescribedBy(id: string, error?: string, hint?: string) {
  return error ? `${id}-error` : hint ? `${id}-hint` : undefined
}

export function TextField({
  label,
  error,
  hint,
  unit,
  ...props
}: Omit<ComponentProps<typeof Input>, "id"> & {
  id: string
  label: string
  error?: string
  /** Help shown under the field. An error takes its place. */
  hint?: string
  /** Shown inside the field, before the value, such as "$". */
  unit?: string
}) {
  const { id } = props
  const inputProps = {
    name: id,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": getDescribedBy(id, error, hint),
    ...props,
  }

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {unit ? (
        <InputGroup>
          <InputGroupAddon>{unit}</InputGroupAddon>
          <InputGroupInput {...inputProps} />
        </InputGroup>
      ) : (
        <Input {...inputProps} />
      )}
      {error ? (
        <FieldMessage id={`${id}-error`} message={error} />
      ) : (
        hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>
      )}
    </Field>
  )
}

export function TextAreaField({
  label,
  error,
  ...props
}: Omit<ComponentProps<typeof Textarea>, "id"> & {
  id: string
  label: string
  error?: string
}) {
  const errorId = `${props.id}-error`

  return (
    <Field>
      <FieldLabel htmlFor={props.id}>{label}</FieldLabel>
      <Textarea
        name={props.id}
        rows={3}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <FieldMessage id={errorId} message={error} />}
    </Field>
  )
}
