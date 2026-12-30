import { useState, type ReactElement, type ReactNode } from "react"

import { SubmitButton } from "@/components/shared/submit-button"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

type Question = {
  /** A specific question, such as "Delete complaint?" */
  title: string
  /** What will happen, naming the thing it happens to. */
  description: string
  action: string
  pendingAction: string
  /** The button that changes nothing. Defaults to "Cancel". */
  cancelLabel?: string
  isDestructive?: boolean
  /** The dialog stays open if this rejects. Say why with a toast. */
  onConfirm: () => Promise<unknown>
}

/**
 * Asks before doing something that matters. `trigger` is the button and
 * `children` can hold a field that goes with the answer.
 */
export function ConfirmDialog({
  trigger,
  children,
  ...question
}: Question & { trigger: ReactElement; children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  // Fixed when it opens, so the words do not change while it closes.
  const [asked, setAsked] = useState<Question>(question)

  function handleOpenChange(nextOpen: boolean) {
    if (pending) return
    if (nextOpen) setAsked(question)
    setOpen(nextOpen)
  }

  async function confirm() {
    if (pending) return
    setPending(true)
    try {
      await asked.onConfirm()
      setOpen(false)
    } catch {
      // The action has already said what went wrong.
    } finally {
      setPending(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{asked.title}</AlertDialogTitle>
          <AlertDialogDescription>{asked.description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel aria-disabled={pending}>
            {asked.cancelLabel ?? "Cancel"}
          </AlertDialogCancel>
          <SubmitButton
            type="button"
            variant={asked.isDestructive ? "destructive" : "default"}
            pending={pending}
            pendingLabel={asked.pendingAction}
            onClick={confirm}
          >
            {asked.action}
          </SubmitButton>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
