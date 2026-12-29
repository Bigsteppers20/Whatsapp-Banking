import { useEffect } from "react"
import { Navigate, Outlet, useLocation } from "react-router"

import { useAuth } from "@/auth/auth-context"

export function RequireAuth() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    const from = location.pathname + location.search
    return <Navigate to="/login" replace state={{ from }} />
  }
  return <Outlet />
}

/** Sends people who are already logged in to the page they asked for. */
export function GuestOnly() {
  const { user } = useAuth()
  const { state } = useLocation()

  if (user) return <Navigate to={state?.from ?? "/"} replace />
  return <Outlet />
}

/** A route of its own, so logging out never remembers the page you left. */
export function LogOut() {
  const { user, logOut } = useAuth()

  useEffect(() => {
    logOut()
  })

  return user ? null : <Navigate to="/login" replace />
}
