import type { ReactElement } from "react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import type { Product } from "@/products/types"
import { useDeleteProduct } from "@/products/use-products"

/** Asks before deleting. `trigger` is the button. */
export function DeleteProduct({
  product,
  trigger,
  onDeleted,
}: {
  product: Product
  trigger: ReactElement
  onDeleted?: () => void
}) {
  const { mutateAsync: deleteProduct } = useDeleteProduct(product)

  return (
    <ConfirmDialog
      trigger={trigger}
      title="Delete product?"
      description={`${product.name} will be removed and customers will no longer see it. This cannot be undone.`}
      action="Delete product"
      pendingAction="Deleting"
      isDestructive
      onConfirm={async () => {
        await deleteProduct()
        onDeleted?.()
      }}
    />
  )
}
