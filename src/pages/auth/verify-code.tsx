import { useRef, useState, type FormEvent } from "react"
import { Navigate, useNavigate } from "react-router"

import { authApi, getErrorMessage } from "@/auth/auth-api"
import { SubmitButton } from "@/components/shared/submit-button"
import { FieldMessage } from "@/components/shared/text-field"
import { Banner } from "@/components/shared/status"
import { Button } from "@/components/ui/button"
import { InputOTP, InputOTPSlot } from "@/components/ui/input-otp"
import { Muted } from "@/components/typography"
import { useResetFlow } from "@/components/layout/auth-layout"
import { AuthForm } from "@/pages/auth/auth-form"

const CODE_LENGTH = 6

export function VerifyCodePage() {
  const navigate = useNavigate()
  const { resetFlow, setResetFlow } = useResetFlow()
  const [code, setCode] = useState("")
  const [error, setError] = useState<string>()
  const [resent, setResent] = useState(false)
  const [pending, setPending] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { email } = resetFlow

  if (!email) return <Navigate to="/forgot-password" replace />

  function fail(message: string) {
    setError(message)
    inputRef.current?.focus()
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || !email) return

    setResent(false)
    setError(undefined)
    if (code.length < CODE_LENGTH) return fail("Enter the 6-digit code")

    setPending(true)
    try {
      const token = await authApi.verifyResetCode(email, code)
      setResetFlow({ email, token })
      navigate("/reset-password", { replace: true })
    } catch (error) {
      setPending(false)
      fail(getErrorMessage(error))
    }
  }

  async function handleResend() {
    if (!email) return
    setError(undefined)
    setResent(false)
    setCode("")
    try {
      await authApi.sendResetCode(email)
      setResent(true)
      inputRef.current?.focus()
    } catch (error) {
      fail(getErrorMessage(error))
    }
  }

  return (
    <AuthForm
      title="Enter verification code"
      description={`We sent a 6-digit code to ${email}.`}
      onSubmit={handleSubmit}
    >
      <div className="flex flex-col gap-1.5">
        <InputOTP
          ref={inputRef}
          maxLength={CODE_LENGTH}
          value={code}
          onChange={setCode}
          pattern="^\d+$"
          inputMode="numeric"
          autoComplete="one-time-code"
          aria-label="Verification code"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "code-error" : undefined}
          containerClassName="grid grid-cols-6 gap-2"
        >
          {Array.from({ length: CODE_LENGTH }, (_, index) => (
            <InputOTPSlot
              key={index}
              index={index}
              aria-invalid={error ? true : undefined}
              className="h-12 w-full rounded-lg border text-lg font-semibold tabular-nums"
            />
          ))}
        </InputOTP>
        {error && <FieldMessage id="code-error" message={error} />}
      </div>
      <SubmitButton pending={pending} pendingLabel="Checking...">
        Verify code
      </SubmitButton>
      <Muted className="text-center">
        Did not get a code?{" "}
        <Button
          type="button"
          variant="link"
          className="h-auto p-0 underline"
          onClick={handleResend}
        >
          Send again
        </Button>
      </Muted>
      {resent && <Banner tone="ok">A new code is on its way.</Banner>}
    </AuthForm>
  )
}
