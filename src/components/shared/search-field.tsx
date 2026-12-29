import { SearchIcon } from "lucide-react"
import { cn } from "cn"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

export function SearchField({
  label,
  value,
  onChange,
  className,
}: {
  /** Shown as the placeholder and read out as the name. */
  label: string
  value: string
  onChange: (value: string) => void
  className?: string
}) {
  return (
    <InputGroup className={cn("w-full bg-card sm:w-72", className)}>
      <InputGroupAddon>
        <SearchIcon aria-hidden />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        aria-label={label}
        placeholder={label}
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </InputGroup>
  )
}
