import type { ComponentProps } from "react"
import { CircleAlertIcon } from "lucide-react"

import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

export function FieldMessage({ id, message }: { id: string; message: string }) {
  return (
    <FieldError id={id} className="flex items-start gap-1.5">
      <CircleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </FieldError>
  )
}

export function TextField({
  label,
  error,
  ...props
}: Omit<ComponentProps<typeof Input>, "id"> & {
  id: string
  label: string
  error?: string
}) {
  const errorId = `${props.id}-error`

  return (
    <Field>
      <FieldLabel htmlFor={props.id}>{label}</FieldLabel>
      <Input
        name={props.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...props}
      />
      {error && <FieldMessage id={errorId} message={error} />}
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
