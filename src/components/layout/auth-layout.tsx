import { useState } from "react"
import { Outlet, useOutletContext } from "react-router"

import symbol from "@/assets/inlaks-symbol.png"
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

/** The brand panel, on wide screens only. */
function GlassPanel() {
  return (
    <aside className="fluted-glass hidden w-[42%] max-w-2xl flex-col justify-end rounded-2xl p-6 lg:flex">
      <span aria-hidden className="fluted-glass-refraction" />
      <div className="glass-card flex flex-col items-center gap-6 px-6 py-10 text-center">
        <span className="rounded-2xl bg-white p-3 shadow-sm">
          <img src={symbol} alt="" className="size-10" />
        </span>
        <p className="max-w-sm text-3xl leading-tight font-semibold tracking-tight text-balance">
          Every customer conversation,{" "}
          <span className="text-inlaks-navy-400">in one place.</span>
        </p>
      </div>
    </aside>
  )
}

export function AuthLayout() {
  const [resetFlow, setResetFlow] = useState<ResetFlow>({})

  return (
    <div className="flex min-h-svh gap-3 bg-card lg:bg-background lg:p-4">
      <GlassPanel />
      <div className="flex min-w-0 flex-1 flex-col bg-card p-6 lg:rounded-2xl lg:px-8 lg:shadow-xs lg:ring-1 lg:ring-border">
        <header>
          <BrandMark className="h-9 dark:hidden" />
          <BrandMark inverted className="hidden h-9 dark:block" />
        </header>
        <main className="flex flex-1 items-center justify-center py-10">
          <Outlet
            context={{ resetFlow, setResetFlow } satisfies AuthOutletContext}
          />
        </main>
        <footer className="text-xs text-muted-foreground">
          WhatsApp Banking back office
        </footer>
      </div>
    </div>
  )
}

export function useResetFlow() {
  return useOutletContext<AuthOutletContext>()
}
