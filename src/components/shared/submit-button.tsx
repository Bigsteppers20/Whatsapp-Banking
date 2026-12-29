import type { ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/** Stays focusable while working, so keyboard and screen reader users keep their place. */
export function SubmitButton({
  pending,
  pendingLabel,
  children,
  ...props
}: ComponentProps<typeof Button> & { pending: boolean; pendingLabel: string }) {
  return (
    <Button type="submit" aria-disabled={pending} {...props}>
      {pending ? (
        <>
          <Spinner aria-hidden /> {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  )
}
