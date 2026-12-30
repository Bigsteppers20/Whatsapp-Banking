import { isDemo } from "@/lib/demo-mode"

export type User = {
  name: string
  email: string
  role: string
}

/** A failure the person can act on. Anything else is treated as a connection problem. */
export class AuthError extends Error {}

export interface AuthApi {
  logIn(email: string, password: string): Promise<User>
  sendResetCode(email: string): Promise<void>
  /** Returns a one-time token that allows a single password reset. */
  verifyResetCode(email: string, code: string): Promise<string>
  resetPassword(resetToken: string, password: string): Promise<void>
  /** For the person who is logged in. */
  changePassword(currentPassword: string, password: string): Promise<void>
}

/** Fills in the log in page while developing. Null in production builds. */
export const demoLogIn = isDemo
  ? { email: "admin@example.com", password: "demo-password" }
  : null

/**
 * Stand-in used only by `pnpm dev`, so the screens can be clicked through
 * before the real service exists. See README for the demo details.
 */
function createDemoApi(): AuthApi {
  const user: User = {
    name: "Admin User",
    email: "admin@example.com",
    role: "Admin",
  }
  let password = "demo-password"
  let resetToken: string | null = null
  const wait = () => new Promise((resolve) => setTimeout(resolve, 500))

  return {
    async logIn(email, attempt) {
      await wait()
      if (email.toLowerCase() !== user.email || attempt !== password) {
        throw new AuthError("Email or password is incorrect. Try again.")
      }
      return user
    },
    async sendResetCode() {
      // Succeeds for any address, so it never reveals which accounts exist.
      await wait()
    },
    async verifyResetCode(email, code) {
      await wait()
      if (email.toLowerCase() !== user.email || code !== "123456") {
        throw new AuthError(
          "That code is incorrect or has expired. Request a new one."
        )
      }
      resetToken = crypto.randomUUID()
      return resetToken
    },
    async resetPassword(token, next) {
      await wait()
      if (!resetToken || token !== resetToken) {
        throw new AuthError("This reset has expired. Request a new code.")
      }
      password = next
      resetToken = null
    },
    async changePassword(currentPassword, next) {
      await wait()
      if (currentPassword !== password) {
        throw new AuthError("This password is incorrect")
      }
      password = next
    },
  }
}

const notConnected = async (): Promise<never> => {
  throw new Error("The authentication service is not connected")
}

// TODO: replace with the real service. Production builds refuse every log in
// until then, so the demo account can never be deployed by accident.
const unconnectedApi: AuthApi = {
  logIn: notConnected,
  sendResetCode: notConnected,
  verifyResetCode: notConnected,
  resetPassword: notConnected,
  changePassword: notConnected,
}

export const authApi: AuthApi = isDemo ? createDemoApi() : unconnectedApi

export function getErrorMessage(error: unknown) {
  return error instanceof AuthError
    ? error.message
    : "Something went wrong. Check your connection and try again."
}
