import { useState } from "react"
import { Outlet, useOutletContext } from "react-router"

import { BrandMark } from "@/components/shared/brand-mark"

/**
 * Details carried between the password reset steps. Held in memory only, so
 * the reset token never reaches the URL or browser history.
 */
export type ResetFlow = { email?: string; token?: string; done?: boolean }

type AuthOutletContext = {
  resetFlow: ResetFlow
  setResetFlow: (flow: ResetFlow) => void
}

export function AuthLayout() {
  const [resetFlow, setResetFlow] = useState<ResetFlow>({})

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <div className="relative overflow-hidden surface-night lg:w-1/2">
        <div aria-hidden className="absolute inset-0 glow-brand" />
        <div aria-hidden className="absolute inset-0 dot-grid" />
        <div className="relative flex h-full flex-col justify-between gap-10 p-6 sm:p-10 lg:p-14">
          <BrandMark inverted className="h-10 self-start lg:h-12" />
          <p className="max-w-lg font-serif text-4xl leading-tight text-balance lg:text-6xl lg:leading-[1.05]">
            Every customer conversation, in one place.
          </p>
          <p className="text-sm text-sidebar-foreground/70 max-lg:hidden">
            WhatsApp Banking back office
          </p>
        </div>
      </div>
      <main className="flex flex-1 items-start justify-center px-6 py-10 lg:items-center">
        <Outlet
          context={{ resetFlow, setResetFlow } satisfies AuthOutletContext}
        />
      </main>
    </div>
  )
}

export function useResetFlow() {
  return useOutletContext<AuthOutletContext>()
}
