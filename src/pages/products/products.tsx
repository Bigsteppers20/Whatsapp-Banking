import { EyeIcon, PackageIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import type { Column } from "@/components/shared/data-table"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { IconButton, IconLink } from "@/components/shared/icon-button"
import { ImportDialog } from "@/components/shared/import-dialog"
import { numberColumn } from "@/components/shared/number-column"
import { PagedTable } from "@/components/shared/paged-table"
import { SearchField } from "@/components/shared/search-field"
import { TextLink } from "@/components/shared/text-link"
import { buttonVariants } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useListParams } from "@/hooks/use-list-params"
import { DeleteProduct } from "@/pages/products/delete-product"
import {
  productSorts,
  productTypes,
  type Product,
  type ProductSort,
} from "@/products/types"
import { useImportProducts, useProductList } from "@/products/use-products"

const [DEFAULT_SORT] = productSorts

function SortSelect({
  value,
  onChange,
}: {
  value: ProductSort
  onChange: (value: ProductSort) => void
}) {
  return (
    <Select value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label="Sort products by" className="bg-card">
        <SelectValue>{(sort: ProductSort) => `Sort: ${sort}`}</SelectValue>
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">
        {productSorts.map((sort) => (
          <SelectItem key={sort} value={sort}>
            {sort}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function ProductsPage() {
  const list = useListParams()
  const navigate = useNavigate()
  const { search, page, pageSize } = list
  const type = list.getFilter("type", productTypes)
  const sort = list.getFilter("sort", productSorts) ?? DEFAULT_SORT
  const query = useProductList({ search, type, sort, page, pageSize })
  const { mutateAsync: importProducts } = useImportProducts()

  const detailPath = ({ id }: Product) => `/products/${id}`

  const createLink = (
    <Link
      to="/products/new"
      state={list.linkState}
      className={buttonVariants()}
    >
      <PlusIcon aria-hidden />
      Create product
    </Link>
  )

  const columns: Column<Product>[] = [
    numberColumn(query.data?.page ?? 1, pageSize),
    {
      header: "Name",
      isRowName: true,
      cell: (product) => (
        <TextLink to={detailPath(product)} state={list.linkState}>
          {product.name}
        </TextLink>
      ),
    },
    { header: "Type", cell: (product) => product.type },
    { header: "Category", cell: (product) => product.category },
    {
      header: "Interest rate",
      align: "right",
      isSortedDescending: sort === "Interest rate",
      cell: ({ interestRate }) => (
        <span className="tabular-nums">{interestRate}%</span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (product) => (
        <div className="-mr-2 flex justify-end">
          <IconLink
            icon={EyeIcon}
            label="View"
            subject={product.name}
            to={detailPath(product)}
            state={list.linkState}
          />
          <DeleteProduct
            product={product}
            trigger={
              <IconButton
                icon={Trash2Icon}
                label="Delete"
                subject={product.name}
                className="text-destructive hover:text-destructive"
              />
            }
          />
        </div>
      ),
    },
  ]

  return (
    <PortalPage
      eyebrow="Govern"
      title="Products"
      actions={
        <>
          <ImportDialog records="products" onImport={importProducts} />
          {createLink}
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            label="Search product name, type"
            value={list.searchText}
            onChange={list.setSearchText}
          />
          <SortSelect
            value={sort}
            onChange={(value) =>
              list.setFilter("sort", value === DEFAULT_SORT ? null : value)
            }
          />
          <FilterTabs
            label="Product type"
            options={[
              { value: "Credit card", label: "Credit" },
              { value: "Loan request", label: "Loan" },
              { value: "Savings", label: "Savings" },
            ]}
            value={type}
            onChange={(value) => list.setFilter("type", value)}
          />
        </div>
        <PagedTable
          label="Products"
          query={query}
          list={list}
          filters={{ type }}
          columns={columns}
          onOpenRow={(product) =>
            navigate(detailPath(product), { state: list.linkState })
          }
          empty={{
            icon: PackageIcon,
            title: "No products yet",
            description: "Create your first product, or import a list.",
            action: createLink,
          }}
        />
      </div>
    </PortalPage>
  )
}
