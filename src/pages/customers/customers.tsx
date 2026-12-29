import { UsersIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import type { Column } from "@/components/shared/data-table"
import { PagedTable } from "@/components/shared/paged-table"
import { SearchField } from "@/components/shared/search-field"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { TextLink } from "@/components/shared/text-link"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Customer, CustomerStatusFilter } from "@/customers/types"
import { useCustomerList } from "@/customers/use-customers"
import { useListParams } from "@/hooks/use-list-params"
import { formatDate } from "@/lib/format"
import { BlacklistButton } from "@/pages/customers/blacklist-button"

const statusFilters: { value: CustomerStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "blacklisted", label: "Blacklisted" },
]

export function CustomersPage() {
  const list = useListParams()
  const navigate = useNavigate()

  const { search, page, pageSize } = list
  const status = list.getFilter("status", ["active", "blacklisted"])
  const query = useCustomerList({
    search,
    status: status ?? "all",
    page,
    pageSize,
  })

  const profilePath = (customer: Customer) => `/customers/${customer.id}`

  const columns: Column<Customer>[] = [
    {
      header: "No.",
      cell: (_customer, index) => (
        <span className="text-muted-foreground tabular-nums">
          {((query.data?.page ?? 1) - 1) * pageSize + index + 1}
        </span>
      ),
    },
    {
      header: "Name",
      isRowName: true,
      cell: (customer) => (
        <TextLink to={profilePath(customer)} state={list.linkState}>
          {customer.name ?? (
            <span className="font-normal text-muted-foreground">No name</span>
          )}
        </TextLink>
      ),
    },
    {
      header: "Phone number",
      cell: (customer) => (
        <span className="tabular-nums">{customer.phone}</span>
      ),
    },
    {
      header: "Date created",
      cell: (customer) => (
        <span className="tabular-nums">{formatDate(customer.createdAt)}</span>
      ),
    },
    {
      header: "Status",
      cell: (customer) => {
        const word = customer.blacklisted ? "Blacklisted" : "Active"
        return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
      },
    },
    {
      header: "Actions",
      align: "right",
      cell: (customer) => (
        <BlacklistButton
          customer={customer}
          variant="ghost"
          size="sm"
          className={
            customer.blacklisted
              ? "-mr-2.5 text-primary"
              : "-mr-2.5 text-destructive hover:text-destructive"
          }
        />
      ),
    },
  ]

  return (
    <PortalPage eyebrow="Operate" title="Customers">
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            label="Search customer name, phone"
            value={list.searchText}
            onChange={list.setSearchText}
          />
          <Tabs
            value={status ?? "all"}
            onValueChange={(value) =>
              list.setFilter("status", value === "all" ? null : value)
            }
          >
            <TabsList aria-label="Status">
              {statusFilters.map(({ value, label }) => (
                <TabsTrigger key={value} value={value} className="px-3">
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
        <PagedTable
          label="Customers"
          query={query}
          list={list}
          filters={{ status }}
          columns={columns}
          onOpenRow={(customer) =>
            navigate(profilePath(customer), { state: list.linkState })
          }
          empty={{
            icon: UsersIcon,
            title: "No customers yet",
            description:
              "Customers are added when they first message the bank.",
          }}
        />
      </div>
    </PortalPage>
  )
}
