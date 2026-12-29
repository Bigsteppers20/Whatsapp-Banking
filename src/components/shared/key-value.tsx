import type { ReactNode } from "react"

/** A label with its value on the right. Put them inside a `<dl>`. */
export function KeyValue({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4 border-b py-2 last:border-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="text-right font-medium break-words">{children}</dd>
    </div>
  )
}
