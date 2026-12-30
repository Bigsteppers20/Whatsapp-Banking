import { CreditCardIcon, EyeIcon, PencilIcon, PlusIcon } from "lucide-react"
import { Link, useNavigate } from "react-router"

import {
  cardRequestStatuses,
  cardTypes,
  type CardRequest,
} from "@/card-requests/types"
import {
  getRequesterLabel,
  useCardRequestList,
} from "@/card-requests/use-card-requests"
import { PortalPage } from "@/components/layout/portal-page"
import type { Column } from "@/components/shared/data-table"
import { FilterSelect } from "@/components/shared/filter-select"
import { IconLink } from "@/components/shared/icon-button"
import { PagedTable } from "@/components/shared/paged-table"
import { SearchField } from "@/components/shared/search-field"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { TextLink } from "@/components/shared/text-link"
import { buttonVariants } from "@/components/ui/button"
import { useListParams } from "@/hooks/use-list-params"

export function CardRequestsPage() {
  const list = useListParams()
  const navigate = useNavigate()
  const { search, page, pageSize } = list
  const cardType = list.getFilter("type", cardTypes)
  const status = list.getFilter("status", cardRequestStatuses)
  const query = useCardRequestList({ search, cardType, status, page, pageSize })

  const detailPath = ({ id }: CardRequest) => `/card-requests/${id}`

  const newRequestLink = (
    <Link
      to="/card-requests/new"
      state={list.linkState}
      className={buttonVariants()}
    >
      <PlusIcon aria-hidden />
      New card request
    </Link>
  )

  const columns: Column<CardRequest>[] = [
    {
      header: "Customer",
      isRowName: true,
      cell: (request) => (
        <div className="py-1">
          <TextLink to={detailPath(request)} state={list.linkState}>
            {request.customerName ?? (
              <span className="font-normal text-muted-foreground">No name</span>
            )}
          </TextLink>
          <p className="text-xs font-normal text-muted-foreground tabular-nums">
            {request.phone}
          </p>
        </div>
      ),
    },
    { header: "Card type", cell: (request) => request.cardType },
    {
      header: "Employment status",
      cell: (request) => request.employmentStatus,
    },
    {
      header: "Status",
      cell: ({ status: word }) => (
        <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (request) => {
        const subject = `${request.cardType} for ${getRequesterLabel(request)}`
        return (
          <div className="-mr-2 flex justify-end">
            <IconLink
              icon={EyeIcon}
              label="View details"
              subject={subject}
              to={detailPath(request)}
              state={list.linkState}
            />
            <IconLink
              icon={PencilIcon}
              label="Edit"
              subject={subject}
              to={`${detailPath(request)}/edit`}
              state={list.linkState}
            />
          </div>
        )
      },
    },
  ]

  return (
    <PortalPage
      eyebrow="Operate"
      title="Card requests"
      actions={newRequestLink}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <SearchField
            label="Search card requests"
            value={list.searchText}
            onChange={list.setSearchText}
          />
          <FilterSelect
            label="Card type"
            allLabel="All card types"
            options={cardTypes}
            value={cardType}
            onChange={(value) => list.setFilter("type", value)}
          />
          <FilterSelect
            label="Status"
            allLabel="All statuses"
            options={cardRequestStatuses}
            value={status}
            onChange={(value) => list.setFilter("status", value)}
          />
        </div>
        <PagedTable
          label="Card requests"
          query={query}
          list={list}
          filters={{ type: cardType, status }}
          columns={columns}
          onOpenRow={(request) =>
            navigate(detailPath(request), { state: list.linkState })
          }
          empty={{
            icon: CreditCardIcon,
            title: "No card requests yet",
            description:
              "Requests made in chat or by your team will show here.",
            action: newRequestLink,
          }}
        />
      </div>
    </PortalPage>
  )
}
