import { PackageIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { Link, useLocation, useNavigate, useParams } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { DetailsCard } from "@/components/shared/details-card"
import { IconTile } from "@/components/shared/icon-tile"
import { KeyValue } from "@/components/shared/key-value"
import { RecordState } from "@/components/shared/record-state"
import { StatusBadge } from "@/components/shared/status"
import { Button, buttonVariants } from "@/components/ui/button"
import { getListLink } from "@/hooks/use-list-params"
import { formatMoney } from "@/lib/format"
import { DeleteProduct } from "@/pages/products/delete-product"
import { figureIcons } from "@/pages/products/figure-icons"
import { productFigures } from "@/products/types"
import { useProduct } from "@/products/use-products"

export function ProductDetailPage() {
  const { productId = "" } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const query = useProduct(productId)
  const product = query.data
  const listLink = { label: "Products", ...getListLink("/products", state) }

  if (!product) {
    return <RecordState query={query} record="product" listLink={listLink} />
  }

  return (
    <PortalPage
      title={product.name}
      media={<IconTile icon={PackageIcon} className="size-14 rounded-xl" />}
      parents={[listLink]}
      actions={
        <>
          <DeleteProduct
            product={product}
            trigger={
              <Button
                variant="outline"
                className="text-destructive hover:text-destructive"
              >
                <Trash2Icon aria-hidden />
                Delete
              </Button>
            }
            onDeleted={() =>
              void navigate(listLink.to, {
                state: listLink.state,
                replace: true,
              })
            }
          />
          <Link
            to={`/products/${productId}/edit`}
            state={state}
            className={buttonVariants()}
          >
            <PencilIcon aria-hidden />
            Edit product
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex gap-2">
          <StatusBadge tone="brand">{product.type}</StatusBadge>
          <StatusBadge tone="neutral">{product.category}</StatusBadge>
        </div>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <DetailsCard icon={PackageIcon} title="Basic information">
            <KeyValue label="Product name">{product.name}</KeyValue>
            <KeyValue label="Product type">{product.type}</KeyValue>
            <KeyValue label="Category">{product.category}</KeyValue>
            <KeyValue label="Interest rate">{product.interestRate}%</KeyValue>
          </DetailsCard>
          {productFigures.map(({ title, fields }) => (
            <DetailsCard key={title} icon={figureIcons[title]} title={title}>
              {fields.map(({ name, label, unit }) => (
                <KeyValue key={name} label={label}>
                  <span className="tabular-nums">
                    {unit === "money"
                      ? formatMoney(product[name])
                      : product[name]}
                  </span>
                </KeyValue>
              ))}
            </DetailsCard>
          ))}
        </div>
      </div>
    </PortalPage>
  )
}
