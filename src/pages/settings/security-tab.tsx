import { useState, type FormEvent } from "react"
import { LockIcon, LockKeyholeIcon } from "lucide-react"
import { toast } from "sonner"

import { authApi, AuthError } from "@/auth/auth-api"
import { useAuth } from "@/auth/auth-context"
import { checkNewPassword } from "@/auth/password"
import { SectionHeader } from "@/components/shared/section-header"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { Card, CardContent } from "@/components/ui/card"
import { focusFirstError, type FieldErrors } from "@/lib/form"

export function SecurityTab() {
  const { user } = useAuth()
  const [errors, setErrors] = useState<
    FieldErrors<"current" | "password" | "confirm">
  >({})
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = event.currentTarget
    const data = new FormData(form)
    const current = String(data.get("current"))
    const password = String(data.get("password"))
    const nextErrors = {
      current: current ? undefined : "Enter your current password",
      ...checkNewPassword(password, String(data.get("confirm"))),
    }
    setErrors(nextErrors)
    if (focusFirstError(form, nextErrors)) return

    setPending(true)
    try {
      await authApi.changePassword(current, password)
      form.reset()
      toast.success("Password updated", {
        description: "Use your new password next time you log in.",
      })
    } catch (error) {
      if (error instanceof AuthError) {
        const refused = { current: error.message }
        setErrors(refused)
        focusFirstError(form, refused)
      } else {
        toast.error("Password could not be updated", {
          description: "Nothing has changed. Try again.",
        })
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <Card className="max-w-md">
      <SectionHeader icon={LockKeyholeIcon} title="Change password" />
      <CardContent>
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col items-start gap-4"
        >
          {/* Tells password managers whose password this is. */}
          <input
            hidden
            readOnly
            type="text"
            autoComplete="username"
            value={user?.email ?? ""}
          />
          <TextField
            id="current"
            label="Current password"
            type="password"
            autoComplete="current-password"
            error={errors.current}
          />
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
          <SubmitButton pending={pending} pendingLabel="Updating">
            <LockIcon aria-hidden />
            Update password
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  )
}
