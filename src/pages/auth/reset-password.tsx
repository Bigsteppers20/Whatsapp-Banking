import { useState, type FormEvent } from "react"
import { Navigate, useNavigate } from "react-router"

import { authApi, getErrorMessage } from "@/auth/auth-api"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { useResetFlow } from "@/components/layout/auth-layout"
import { focusFirstError, type FieldErrors } from "@/lib/form"
import { AuthForm } from "@/pages/auth/auth-form"

const MIN_PASSWORD_LENGTH = 8

export function ResetPasswordPage() {
  const navigate = useNavigate()
  const { resetFlow, setResetFlow } = useResetFlow()
  const [errors, setErrors] = useState<FieldErrors<"password" | "confirm">>({})
  const [formError, setFormError] = useState<string>()
  const [pending, setPending] = useState(false)
  const { token, done } = resetFlow

  if (done) return <Navigate to="/password-reset" replace />
  if (!token) return <Navigate to="/forgot-password" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !token) return

    const data = new FormData(event.currentTarget)
    const password = String(data.get("password"))
    const nextErrors = {
      password:
        password.length < MIN_PASSWORD_LENGTH
          ? `Use at least ${MIN_PASSWORD_LENGTH} characters`
          : undefined,
      confirm:
        password !== String(data.get("confirm"))
          ? "The two passwords do not match"
          : undefined,
    }
    setErrors(nextErrors)
    setFormError(undefined)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    setPending(true)
    try {
      await authApi.resetPassword(token, password)
      setResetFlow({ done: true })
      navigate("/password-reset", { replace: true })
    } catch (error) {
      setFormError(getErrorMessage(error))
      setPending(false)
    }
  }

  return (
    <AuthForm
      title="Create new password"
      description="Choose a new password for your account."
      error={formError}
      onSubmit={handleSubmit}
    >
      <TextField
        id="password"
        label="New password"
        type="password"
        autoComplete="new-password"
        error={errors.password}
      />
      <TextField
        id="confirm"
        label="Confirm password"
        type="password"
        autoComplete="new-password"
        error={errors.confirm}
      />
      <SubmitButton pending={pending} pendingLabel="Resetting...">
        Reset password
      </SubmitButton>
    </AuthForm>
  )
}
