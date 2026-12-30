import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

/** A line icon on a pale navy tile. Decorative: the text beside it says it all. */
export function IconTile({
  icon: Icon,
  className,
}: {
  icon: LucideIcon
  className?: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary [&_svg]:size-1/2",
        className
      )}
    >
      <Icon />
    </span>
  )
}
