import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router"

import { authApi, getErrorMessage } from "@/auth/auth-api"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { Muted } from "@/components/typography"
import { useResetFlow } from "@/components/layout/auth-layout"
import { focusFirstError, isEmail } from "@/lib/form"
import { AuthForm, AuthLink } from "@/pages/auth/auth-form"

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { resetFlow, setResetFlow } = useResetFlow()
  const [emailError, setEmailError] = useState<string>()
  const [formError, setFormError] = useState<string>()
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const email = String(new FormData(event.currentTarget).get("email")).trim()
    const nextError = isEmail(email)
      ? undefined
      : "Enter a full email address, like name@example.com"
    setEmailError(nextError)
    setFormError(undefined)
    if (focusFirstError(event.currentTarget, { email: nextError })) return

    setPending(true)
    try {
      await authApi.sendResetCode(email)
      setResetFlow({ email })
      navigate("/verify-code")
    } catch (error) {
      setFormError(getErrorMessage(error))
      setPending(false)
    }
  }

  return (
    <AuthForm
      title="Forgot password"
      description="Enter your email address to receive a verification code. You will need this code to reset your password."
      error={formError}
      onSubmit={handleSubmit}
    >
      <TextField
        id="email"
        label="Email address"
        type="email"
        placeholder="Enter your email"
        autoComplete="username"
        defaultValue={resetFlow.email}
        error={emailError}
      />
      <SubmitButton pending={pending} pendingLabel="Sending...">
        Send code
      </SubmitButton>
      <Muted className="text-center">
        Already have an account? <AuthLink to="/login">Log in</AuthLink>
      </Muted>
    </AuthForm>
  )
}
