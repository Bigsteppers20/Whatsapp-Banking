import { FieldMessage } from "@/components/shared/text-field"
import { Field, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { countryCodes } from "@/lib/phone"

/** Adds `${id}` and `${id}-code` to the form. See `formatPhone`. */
export function PhoneField({
  id,
  label,
  error,
}: {
  id: string
  label: string
  error?: string
}) {
  const errorId = `${id}-error`

  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <InputGroup>
        <InputGroupAddon className="border-r py-0 pr-1 pl-0">
          <Select name={`${id}-code`} defaultValue={countryCodes[0].code}>
            <SelectTrigger
              size="sm"
              aria-label="Country code"
              className="border-0 bg-transparent text-foreground dark:bg-transparent"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              alignItemWithTrigger={false}
              align="start"
              className="w-44"
            >
              {countryCodes.map(({ code, country }) => (
                <SelectItem key={code} value={code}>
                  {country}
                  <span className="text-muted-foreground">{code}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </InputGroupAddon>
        <InputGroupInput
          id={id}
          name={id}
          type="tel"
          inputMode="tel"
          autoComplete="off"
          placeholder="20 000 0000"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
        />
      </InputGroup>
      {error && <FieldMessage id={errorId} message={error} />}
    </Field>
  )
}
