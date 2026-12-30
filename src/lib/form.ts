export type FieldErrors<Name extends string> = Partial<Record<Name, string>>

/** Moves focus to the first field with an error, in the order given. */
export function focusFirstError(
  form: HTMLFormElement,
  errors: Record<string, string | undefined>
) {
  const name = Object.keys(errors).find((key) => errors[key])
  const found = name ? form.elements.namedItem(name) : null
  // A select is found twice: its button by id and its hidden input by name.
  const field = found instanceof RadioNodeList ? found[0] : found
  if (field instanceof HTMLElement) field.focus()
  return Boolean(name)
}

/** The trimmed text of a form field. */
export function getText(data: FormData, name: string) {
  return String(data.get(name) ?? "").trim()
}

/** Reads "25,000" or "12.50". Null when it is not an amount of zero or more. */
export function parseNumber(text: string) {
  return /^\d[\d,]*(\.\d+)?$/.test(text)
    ? Number(text.replaceAll(",", ""))
    : null
}

/** Whether it is a full web address that starts with http:// or https://. */
export function isWebUrl(value: string) {
  return /^https?:\/\//i.test(value) && URL.canParse(value)
}

export function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}
