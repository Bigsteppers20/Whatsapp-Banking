import type { ReactNode } from "react"

import { Switch } from "@/components/ui/switch"

/** An on or off choice in a form, with the switch on the right. */
export function SwitchField({
  id,
  label,
  description,
  defaultChecked,
}: {
  id: string
  label: string
  description?: ReactNode
  defaultChecked?: boolean
}) {
  const descriptionId = `${id}-description`

  return (
    <div className="flex items-center justify-between gap-4 text-sm">
      <div className="min-w-0">
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <Switch
        id={id}
        name={id}
        defaultChecked={defaultChecked}
        aria-describedby={description ? descriptionId : undefined}
      />
    </div>
  )
}
