import { FieldMessage } from "@/components/shared/text-field"
import { Input } from "@/components/ui/input"
import type { TimeRange } from "@/lib/working-hours"

/** An opening and a closing time on one line. */
export function TimeRangeFields({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: string
  /** What the times are for, such as "Monday". Read out with each field. */
  label: string
  value: TimeRange
  onChange: (value: TimeRange) => void
  error?: string
}) {
  const errorId = `${id}-error`
  const shared = {
    type: "time",
    // Text is larger on phones, so "AM" needs the extra room.
    className: "w-34 md:w-32",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <Input
          {...shared}
          id={id}
          aria-label={`${label} opening time`}
          value={value.opensAt}
          onChange={(event) =>
            onChange({ ...value, opensAt: event.target.value })
          }
        />
        <span className="text-muted-foreground">to</span>
        <Input
          {...shared}
          aria-label={`${label} closing time`}
          value={value.closesAt}
          onChange={(event) =>
            onChange({ ...value, closesAt: event.target.value })
          }
        />
      </div>
      {error && <FieldMessage id={errorId} message={error} />}
    </div>
  )
}
