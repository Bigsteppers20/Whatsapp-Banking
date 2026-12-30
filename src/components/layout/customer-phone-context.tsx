import {
  createContext,
  lazy,
  Suspense,
  use,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { cn } from "cn"
import { flushSync } from "react-dom"
import { useLocation } from "react-router"

import { useSidebar } from "@/components/ui/sidebar"

// The same as `isDemo`, but written out: the build only leaves an `import()` out
// when the condition is in the same file.
const CustomerPhone =
  import.meta.env.DEV || import.meta.env.VITE_DEMO === "true"
    ? lazy(() => import("@/pages/chat/customer-phone"))
    : null

/** From here on the menu, the page and the phone fit next to each other. */
const WIDE_SCREEN = "(min-width: 96rem)"

const CustomerPhoneContext = createContext<{
  /** Opens the mock customer phone, or goes to it when it is open. */
  openPhone: () => void
} | null>(null)

/**
 * The page, with the mock customer phone beside it when that is open. On small
 * screens the phone covers the page until it is closed or you go elsewhere.
 */
export function CustomerPhoneProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  const { open: isMenuOpen, setOpen: setMenuOpen, isMobile } = useSidebar()
  const [phone, setPhone] = useState<{
    /** The page it was opened on. */
    pathname: string
    /** Goes up every time it is opened, to move the focus there. */
    focusKey: number
    hasClosedMenu: boolean
  } | null>(null)
  const openerRef = useRef<Element | null>(null)
  const isCovering = phone?.pathname === pathname

  function openPhone() {
    openerRef.current = document.activeElement
    const closesMenu =
      !phone &&
      isMenuOpen &&
      !isMobile &&
      !window.matchMedia(WIDE_SCREEN).matches
    if (closesMenu) setMenuOpen(false)
    setPhone({
      pathname,
      focusKey: (phone?.focusKey ?? 0) + 1,
      hasClosedMenu: closesMenu || Boolean(phone?.hasClosedMenu),
    })
  }

  function closePhone() {
    if (phone?.hasClosedMenu) setMenuOpen(true)
    // The page must be back before what opened the phone can take the focus.
    flushSync(() => setPhone(null))
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus()
  }

  return (
    <CustomerPhoneContext value={{ openPhone }}>
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col bg-background md:my-2 md:mr-2 md:rounded-2xl",
          isCovering && "max-lg:hidden"
        )}
      >
        {children}
      </div>
      {CustomerPhone && phone && (
        <div
          className={cn(
            "min-w-0 flex-1 lg:max-w-88 lg:flex-none lg:basis-88",
            !isCovering && "max-lg:hidden"
          )}
        >
          <Suspense>
            <CustomerPhone focusKey={phone.focusKey} onClose={closePhone} />
          </Suspense>
        </div>
      )}
    </CustomerPhoneContext>
  )
}

export function useCustomerPhone() {
  const context = use(CustomerPhoneContext)
  if (!context) {
    throw new Error(
      "useCustomerPhone must be used within a CustomerPhoneProvider"
    )
  }
  return context
}
