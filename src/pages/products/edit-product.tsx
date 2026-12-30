import { useLocation, useNavigate, useParams } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { RecordState } from "@/components/shared/record-state"
import { getListLink } from "@/hooks/use-list-params"
import { ProductForm } from "@/pages/products/product-form"
import { useProduct, useUpdateProduct } from "@/products/use-products"

export function EditProductPage() {
  const { productId = "" } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const query = useProduct(productId)
  const product = query.data
  const mutation = useUpdateProduct(productId)
  const listLink = { label: "Products", ...getListLink("/products", state) }

  if (!product) {
    return <RecordState query={query} record="product" listLink={listLink} />
  }

  const detailLink = { to: `/products/${productId}`, state }

  return (
    <PortalPage
      title="Edit product"
      subtitle="All fields are required"
      parents={[listLink, { label: product.name, ...detailLink }]}
    >
      <ProductForm
        initial={product}
        cancelLink={detailLink}
        submitLabel="Save changes"
        pendingLabel="Saving"
        pending={mutation.isPending}
        onSubmit={(input) =>
          mutation.mutate(input, {
            onSuccess: () =>
              void navigate(listLink.to, {
                state: listLink.state,
                replace: true,
              }),
          })
        }
      />
    </PortalPage>
  )
}
