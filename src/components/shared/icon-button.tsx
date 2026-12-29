import type { ComponentProps, ReactElement } from "react"
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

type IconProps = {
  icon: LucideIcon
  /** What it does. Shown as the tooltip. */
  label: string
  /** What it does it to, for screen readers, such as "complaint 1001". */
  subject: string
}

function WithTooltip({
  label,
  children,
}: {
  label: string
  children: ReactElement
}) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function IconButton({
  icon: Icon,
  label,
  subject,
  ...props
}: IconProps & ComponentProps<typeof Button>) {
  return (
    <WithTooltip label={label}>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`${label}: ${subject}`}
        {...props}
      >
        <Icon aria-hidden />
      </Button>
    </WithTooltip>
  )
}

export function IconLink({
  icon: Icon,
  label,
  subject,
  ...props
}: IconProps & ComponentProps<typeof Link>) {
  return (
    <WithTooltip label={label}>
      <Link
        aria-label={`${label}: ${subject}`}
        className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
        {...props}
      >
        <Icon aria-hidden />
      </Link>
    </WithTooltip>
  )
}
