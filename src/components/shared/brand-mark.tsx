import { cn } from "cn"

import logoDark from "@/assets/inlaks-logo-dark.png"
import logoLight from "@/assets/inlaks-logo-light.png"

/** `inverted` is the white wordmark, for dark surfaces. Set the size by height. */
export function BrandMark({
  inverted = false,
  className,
}: {
  inverted?: boolean
  className?: string
}) {
  return (
    <img
      src={inverted ? logoLight : logoDark}
      alt="Inlaks, own tomorrow"
      className={cn("h-10 w-auto max-w-none shrink-0", className)}
    />
  )
}
