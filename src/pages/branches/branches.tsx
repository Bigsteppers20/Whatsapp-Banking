import { EyeIcon, MapPinIcon, PlusIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  branchStatuses,
  formatCoordinates,
  type Branch,
} from "@/branches/types"
import { useBranchList, useImportBranches } from "@/branches/use-branches"
import { PortalPage } from "@/components/layout/portal-page"
import type { Column } from "@/components/shared/data-table"
import { FilterTabs } from "@/components/shared/filter-tabs"
import { IconLink } from "@/components/shared/icon-button"
import { ImportDialog } from "@/components/shared/import-dialog"
import { numberColumn } from "@/components/shared/number-column"
import { PagedTable } from "@/components/shared/paged-table"
import { SearchField } from "@/components/shared/search-field"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { TextLink } from "@/components/shared/text-link"
import { buttonVariants } from "@/components/ui/button"
import { useListParams } from "@/hooks/use-list-params"

export function BranchesPage() {
  const list = useListParams()
  const navigate = useNavigate()
  const { search, page, pageSize } = list
  const status = list.getFilter("status", branchStatuses)
  const query = useBranchList({ search, status, page, pageSize })
  const { mutateAsync: importBranches } = useImportBranches()

  const detailPath = ({ id }: Branch) => `/branches/${id}`

  const createLink = (
    <Link
      to="/branches/new"
      state={list.linkState}
      className={buttonVariants()}
    >
      <PlusIcon aria-hidden />
      Create branch
    </Link>
  )

  const columns: Column<Branch>[] = [
    numberColumn(query.data?.page ?? 1, pageSize),
    {
      header: "Branch name",
      isRowName: true,
      cell: (branch) => (
        <TextLink to={detailPath(branch)} state={list.linkState}>
          {branch.name}
        </TextLink>
      ),
    },
    {
      header: "Phone number",
      cell: ({ phone }) => <span className="tabular-nums">{phone}</span>,
    },
    { header: "City", cell: ({ city }) => city },
    {
      header: "Location",
      cell: (branch) => (
        <span className="tabular-nums">{formatCoordinates(branch)}</span>
      ),
    },
    {
      header: "Status",
      cell: ({ isActive }) => {
        const word = isActive ? "Active" : "Inactive"
        return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
      },
    },
    {
      header: "Actions",
      align: "right",
      cell: (branch) => (
        <div className="-mr-2 flex justify-end">
          <IconLink
            icon={EyeIcon}
            label="View"
            subject={branch.name}
            to={detailPath(branch)}
            state={list.linkState}
          />
        </div>
      ),
    },
  ]

  return (
    <PortalPage
      eyebrow="Govern"
      title="Branch list"
      actions={
        <>
          <ImportDialog records="branches" onImport={importBranches} />
          {createLink}
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <SearchField
            label="Search branch name, location"
            value={list.searchText}
            onChange={list.setSearchText}
          />
          <FilterTabs
            label="Status"
            options={[
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
            value={status}
            onChange={(value) => list.setFilter("status", value)}
          />
        </div>
        <PagedTable
          label="Branches"
          query={query}
          list={list}
          filters={{ status }}
          columns={columns}
          onOpenRow={(branch) =>
            navigate(detailPath(branch), { state: list.linkState })
          }
          empty={{
            icon: MapPinIcon,
            title: "No branches yet",
            description:
              "Create your first branch so customers can find it in chat.",
            action: createLink,
          }}
        />
      </div>
    </PortalPage>
  )
}
