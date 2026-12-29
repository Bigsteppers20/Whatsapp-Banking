import { createContext, use, useState, type ReactNode } from "react"

import { authApi, type User } from "@/auth/auth-api"
import { isDemo } from "@/lib/demo-mode"

type AuthContextValue = {
  user: User | null
  logIn: (email: string, password: string) => Promise<void>
  logOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const DEMO_SESSION_KEY = "demo-session"

// Only the demo keeps its session in the browser, so a refresh does not log you
// out while developing. The real session should come from the server.
function readDemoSession(): User | null {
  if (!isDemo) return null
  try {
    return JSON.parse(sessionStorage.getItem(DEMO_SESSION_KEY) ?? "null")
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readDemoSession)

  async function logIn(email: string, password: string) {
    const nextUser = await authApi.logIn(email, password)
    if (isDemo) {
      sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(nextUser))
    }
    setUser(nextUser)
  }

  function logOut() {
    if (isDemo) sessionStorage.removeItem(DEMO_SESSION_KEY)
    setUser(null)
  }

  return <AuthContext value={{ user, logIn, logOut }}>{children}</AuthContext>
}

export function useAuth() {
  const context = use(AuthContext)
  if (!context) throw new Error("useAuth must be used within an AuthProvider")
  return context
}
