import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

const ALL = "all"

/** A filter with few enough choices to show them all. Null means all. */
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly { value: T; label: string }[]
  value: T | null
  onChange: (value: T | null) => void
}) {
  return (
    <Tabs
      value={value ?? ALL}
      onValueChange={(next) => onChange(next === ALL ? null : (next as T))}
    >
      <TabsList aria-label={label}>
        {[{ value: ALL, label: "All" }, ...options].map((option) => (
          <TabsTrigger key={option.value} value={option.value} className="px-3">
            {option.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
