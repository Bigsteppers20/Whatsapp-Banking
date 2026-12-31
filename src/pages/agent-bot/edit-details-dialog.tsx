import { useState, type FormEvent } from "react"

import type { AgentBot } from "@/agent-bot/types"
import { useUpdateAgentBot } from "@/agent-bot/use-agent-bot"
import { SubmitButton } from "@/components/shared/submit-button"
import { TextField } from "@/components/shared/text-field"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  focusFirstError,
  getText,
  isWebUrl,
  type FieldErrors,
} from "@/lib/form"

export function EditDetailsDialog({
  agentBot,
  onClose,
}: {
  agentBot: AgentBot
  onClose: () => void
}) {
  // The form keeps the values it opened with if the agent bot reloads.
  const [initial] = useState(agentBot)
  const [errors, setErrors] = useState<
    FieldErrors<"name" | "avatarUrl" | "bankName">
  >({})
  const update = useUpdateAgentBot()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (update.isPending) return

    const data = new FormData(event.currentTarget)
    const name = getText(data, "name")
    const avatarUrl = getText(data, "avatarUrl")
    const bankName = getText(data, "bankName")
    const nextErrors = {
      name: name ? undefined : "Enter a name for the assistant",
      avatarUrl:
        !avatarUrl || isWebUrl(avatarUrl)
          ? undefined
          : "Enter a complete URL, starting with https://",
      bankName: bankName ? undefined : "Enter the bank name",
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    update.mutate(
      {
        name,
        avatarUrl,
        bankName,
        branch: getText(data, "branch"),
        enabledTools: agentBot.enabledTools,
      },
      { onSuccess: onClose }
    )
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && onClose()}
      // A stray click outside must not throw away what was typed.
      disablePointerDismissal
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit details</DialogTitle>
        </DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <TextField
            id="name"
            label="AI name"
            autoComplete="off"
            defaultValue={initial.name}
            error={errors.name}
          />
          <TextField
            id="avatarUrl"
            label="AI avatar URL"
            type="url"
            autoComplete="off"
            placeholder="https://example.com/avatar.png"
            defaultValue={initial.avatarUrl}
            error={errors.avatarUrl}
          />
          <TextField
            id="bankName"
            label="Bank name"
            autoComplete="off"
            defaultValue={initial.bankName}
            error={errors.bankName}
          />
          <TextField
            id="branch"
            label="Branch name"
            autoComplete="off"
            defaultValue={initial.branch}
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <SubmitButton pending={update.isPending} pendingLabel="Saving">
              Save changes
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
