import type { ComponentProps } from "react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { getCustomerLabel, type Customer } from "@/customers/types"
import { useSetBlacklisted } from "@/customers/use-customers"

/** Blacklists or restores a customer, after asking. */
export function BlacklistButton({
  customer,
  ...props
}: { customer: Customer } & ComponentProps<typeof Button>) {
  const { mutateAsync: setBlacklisted } = useSetBlacklisted(customer)
  const label = getCustomerLabel(customer)

  return customer.blacklisted ? (
    <ConfirmDialog
      trigger={
        <Button aria-label={`Restore ${label}`} {...props}>
          Restore
        </Button>
      }
      title="Restore customer?"
      description={`${label} will be able to use WhatsApp Banking again.`}
      action="Restore"
      pendingAction="Restoring"
      onConfirm={() => setBlacklisted(false)}
    />
  ) : (
    <ConfirmDialog
      trigger={
        <Button aria-label={`Blacklist ${label}`} {...props}>
          Blacklist
        </Button>
      }
      title="Blacklist customer?"
      description={`${label} will not be able to use WhatsApp Banking until you restore the account.`}
      action="Blacklist"
      pendingAction="Blacklisting"
      isDestructive
      onConfirm={() => setBlacklisted(true)}
    />
  )
}
