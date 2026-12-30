import type { LucideIcon } from "lucide-react"

import { EmptyState } from "@/components/shared/states"
import { Card } from "@/components/ui/card"
import { getCustomerLabel, type Customer } from "@/customers/types"

/** What a profile tab shows when the customer has nothing there. */
export function NoRecords({
  icon,
  records,
  customer,
}: {
  icon: LucideIcon
  /** Plural and lower case, such as "card requests". */
  records: string
  customer: Customer
}) {
  return (
    <Card className="py-0">
      <EmptyState
        isAwaiting
        icon={icon}
        title={`No ${records} found for this customer`}
        description={`Any ${records} for ${getCustomerLabel(customer)} will show here.`}
      />
    </Card>
  )
}
