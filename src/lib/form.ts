export type FieldErrors<Name extends string> = Partial<Record<Name, string>>

/** Moves focus to the first field with an error, in the order given. */
export function focusFirstError(
  form: HTMLFormElement,
  errors: Record<string, string | undefined>
) {
  const name = Object.keys(errors).find((key) => errors[key])
  const field = name && form.elements.namedItem(name)
  if (field instanceof HTMLElement) field.focus()
  return Boolean(name)
}

/** The trimmed text of a form field. */
export function getText(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim()
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
