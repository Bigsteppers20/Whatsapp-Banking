import { useLocation, useNavigate } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { getListLink } from "@/hooks/use-list-params"
import { ProductForm } from "@/pages/products/product-form"
import { useCreateProduct } from "@/products/use-products"

export function CreateProductPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const listLink = getListLink("/products", state)
  const mutation = useCreateProduct()

  return (
    <PortalPage
      title="Create new product"
      subtitle="All fields are required"
      parents={[{ label: "Products", ...listLink }]}
    >
      <ProductForm
        cancelLink={listLink}
        submitLabel="Create product"
        pendingLabel="Creating"
        pending={mutation.isPending}
        onSubmit={(input) =>
          mutation.mutate(input, {
            onSuccess: () => void navigate("/products", { replace: true }),
          })
        }
      />
    </PortalPage>
  )
}
