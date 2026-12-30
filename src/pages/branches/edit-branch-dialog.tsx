import { useState, type FormEvent } from "react"

import type { Branch } from "@/branches/types"
import { useUpdateBranch } from "@/branches/use-branches"
import { FieldRow } from "@/components/shared/form-card"
import { PhoneField } from "@/components/shared/phone-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { SwitchField } from "@/components/shared/switch-field"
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
import { focusFirstError } from "@/lib/form"
import { readBranch, type BranchErrors } from "@/pages/branches/branch-form"

export function EditBranchDialog({
  branch,
  onClose,
}: {
  branch: Branch
  onClose: () => void
}) {
  // The form keeps the values it opened with if the branch reloads.
  const [initial] = useState(branch)
  const [errors, setErrors] = useState<BranchErrors>({})
  const mutation = useUpdateBranch(branch.id)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const { details, errors: nextErrors } = readBranch(
      new FormData(event.currentTarget)
    )
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return
    mutation.mutate(details, { onSuccess: onClose })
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
          <DialogTitle>Edit branch</DialogTitle>
        </DialogHeader>
        <form
          noValidate
          onSubmit={handleSubmit}
          className="flex flex-col gap-4"
        >
          <TextField
            id="name"
            label="Branch name"
            autoComplete="off"
            defaultValue={initial.name}
            error={errors.name}
          />
          <TextField
            id="services"
            label="Services"
            hint="Use commas to separate services"
            autoComplete="off"
            defaultValue={initial.services.join(", ")}
            error={errors.services}
          />
          <FieldRow>
            <TextField
              id="address"
              label="Address"
              autoComplete="off"
              defaultValue={initial.address}
              error={errors.address}
            />
            <TextField
              id="city"
              label="City"
              autoComplete="off"
              defaultValue={initial.city}
              error={errors.city}
            />
            <TextField
              id="latitude"
              label="Latitude"
              autoComplete="off"
              defaultValue={initial.latitude.toFixed(5)}
              error={errors.latitude}
            />
            <TextField
              id="longitude"
              label="Longitude"
              autoComplete="off"
              defaultValue={initial.longitude.toFixed(5)}
              error={errors.longitude}
            />
            <TextField
              id="email"
              label="Email"
              type="email"
              autoComplete="off"
              defaultValue={initial.email}
              error={errors.email}
            />
            <PhoneField
              id="phone"
              label="Phone number"
              defaultValue={initial.phone}
              error={errors.phone}
            />
          </FieldRow>
          <SwitchField
            id="isActive"
            label="Branch is active"
            defaultChecked={initial.isActive}
          />
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <SubmitButton pending={mutation.isPending} pendingLabel="Saving">
              Save changes
            </SubmitButton>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
