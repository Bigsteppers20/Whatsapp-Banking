import type { FormEvent } from "react"
import { Navigate, useNavigate } from "react-router"
import { CircleCheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { useResetFlow } from "@/components/layout/auth-layout"
import { AuthForm } from "@/pages/auth/auth-form"

export function PasswordResetPage() {
  const navigate = useNavigate()
  const { resetFlow } = useResetFlow()

  if (!resetFlow.done) return <Navigate to="/forgot-password" replace />

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    navigate("/login", { replace: true })
  }

  return (
    <AuthForm
      icon={
        <CircleCheckIcon
          aria-hidden
          className="mb-2 size-12 animate-draw-in text-ok"
        />
      }
      title="Password reset"
      description="You can now log in with your new password."
      onSubmit={handleSubmit}
    >
      <Button type="submit">Back to log in</Button>
    </AuthForm>
  )
}
