import { useState, type FormEvent } from "react"

import { demoLogIn, getErrorMessage } from "@/auth/auth-api"
import { useAuth } from "@/auth/auth-context"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { focusFirstError, type FieldErrors } from "@/lib/form"
import { AuthForm, AuthLink } from "@/pages/auth/auth-form"

export function LoginPage() {
  const { logIn } = useAuth()
  const [errors, setErrors] = useState<FieldErrors<"email" | "password">>({})
  const [formError, setFormError] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const data = new FormData(event.currentTarget)
    const email = String(data.get("email")).trim()
    const password = String(data.get("password"))
    const nextErrors = {
      email: email ? undefined : "Enter your email address",
      password: password ? undefined : "Enter your password",
    }
    setErrors(nextErrors)
    setFormError(undefined)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    setPending(true)
    try {
      // GuestOnly redirects once the user is set.
      await logIn(email, password)
    } catch (error) {
      setFormError(getErrorMessage(error))
      setPending(false)
    }
  }

  return (
    <AuthForm
      title="Welcome back"
      description="Enter your credentials to access your account"
      error={formError}
      onSubmit={handleSubmit}
    >
      <TextField
        id="email"
        label="Email address"
        type="email"
        placeholder="Email address"
        autoComplete="username"
        defaultValue={demoLogIn?.email}
        error={errors.email}
      />
      <TextField
        id="password"
        label="Password"
        type="password"
        placeholder="Password"
        autoComplete="current-password"
        defaultValue={demoLogIn?.password}
        error={errors.password}
      />
      <AuthLink to="/forgot-password" className="self-end">
        Forgotten password?
      </AuthLink>
      <SubmitButton pending={pending} pendingLabel="Logging in...">
        Log in
      </SubmitButton>
    </AuthForm>
  )
}
