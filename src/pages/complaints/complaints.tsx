import {
  FileTextIcon,
  FlagIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"
import { Link, useNavigate, useParams } from "react-router"

import {
  complaintStatuses,
  severities,
  type Complaint,
} from "@/complaints/types"
import {
  useComplaintList,
  useDeleteComplaint,
} from "@/complaints/use-complaints"
import { PortalPage } from "@/components/layout/portal-page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import type { Column } from "@/components/shared/data-table"
import { FilterSelect } from "@/components/shared/filter-select"
import { IconButton, IconLink } from "@/components/shared/icon-button"
import { PagedTable } from "@/components/shared/paged-table"
import { SearchField } from "@/components/shared/search-field"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { TextLink } from "@/components/shared/text-link"
import { buttonVariants } from "@/components/ui/button"
import { useListParams } from "@/hooks/use-list-params"
import { formatDateTime } from "@/lib/format"
import { ComplaintDialog } from "@/pages/complaints/complaint-dialog"

function DeleteComplaintButton({ complaint }: { complaint: Complaint }) {
  const { mutateAsync: deleteComplaint } = useDeleteComplaint(complaint)

  return (
    <ConfirmDialog
      trigger={
        <IconButton
          icon={Trash2Icon}
          label="Delete"
          subject={`complaint ${complaint.id}`}
          className="text-destructive hover:text-destructive"
        />
      }
      title="Delete complaint?"
      description={`Complaint ${complaint.id} from ${complaint.customerName ?? complaint.phone} will be removed. This cannot be undone.`}
      action="Delete complaint"
      pendingAction="Deleting"
      isDestructive
      onConfirm={() => deleteComplaint()}
    />
  )
}

export function ComplaintsPage() {
  const list = useListParams()
  const navigate = useNavigate()
  const { complaintId } = useParams()

  const { search, page, pageSize } = list
  const severity = list.getFilter("severity", severities)
  const status = list.getFilter("status", complaintStatuses)
  const query = useComplaintList({ search, severity, status, page, pageSize })

  // The dialogs open over this list, so they keep its search and filters.
  const { query: listQuery } = list.linkState.list
  const dialogState = { search, isOpenedFromList: true }
  const dialogPath = (complaint: Complaint, dialog = "") =>
    `/complaints/${complaint.id}${dialog}${listQuery}`

  const newComplaintLink = (
    <Link
      to="/complaints/new"
      state={list.linkState}
      className={buttonVariants()}
    >
      <PlusIcon aria-hidden />
      Create complaint
    </Link>
  )

  const columns: Column<Complaint>[] = [
    {
      header: "Customer name",
      isRowName: true,
      cell: ({ customerId, customerName }) => {
        const name = customerName ?? (
          <span className="font-normal text-muted-foreground">No name</span>
        )
        return customerId ? (
          <TextLink to={`/customers/${customerId}/complaints`}>{name}</TextLink>
        ) : (
          name
        )
      },
    },
    {
      header: "Phone number",
      cell: ({ phone }) => <span className="tabular-nums">{phone}</span>,
    },
    {
      header: "Description",
      cell: ({ description }) => (
        <p className="line-clamp-2 min-w-48 py-1 whitespace-normal">
          {description}
        </p>
      ),
    },
    {
      header: "Severity",
      cell: ({ severity: word }) => (
        <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
      ),
    },
    {
      header: "Status",
      cell: ({ status: word }) => (
        <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
      ),
    },
    {
      header: "Created at",
      isSortedDescending: true,
      cell: ({ createdAt }) => (
        <span className="font-mono text-xs">{formatDateTime(createdAt)}</span>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (complaint) => {
        const subject = `complaint ${complaint.id}`
        return (
          <div className="-mr-2 flex justify-end">
            {complaint.status === "Resolved" && (
              <IconLink
                icon={FileTextIcon}
                label="View resolution notes"
                subject={subject}
                to={dialogPath(complaint, "/resolution")}
                state={dialogState}
              />
            )}
            {complaint.customerId && (
              <IconLink
                icon={UserIcon}
                label="View customer"
                subject={subject}
                to={`/customers/${complaint.customerId}`}
              />
            )}
            <IconLink
              icon={PencilIcon}
              label="Update status"
              subject={subject}
              to={dialogPath(complaint)}
              state={dialogState}
            />
            <DeleteComplaintButton complaint={complaint} />
          </div>
        )
      },
    },
  ]

  return (
    <PortalPage eyebrow="Operate" title="Complaints" actions={newComplaintLink}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <SearchField
            label="Search complaints"
            value={list.searchText}
            onChange={list.setSearchText}
          />
          <FilterSelect
            label="Severity"
            allLabel="All severities"
            options={severities}
            value={severity}
            onChange={(value) => list.setFilter("severity", value)}
          />
          <FilterSelect
            label="Status"
            allLabel="All statuses"
            options={complaintStatuses}
            value={status}
            onChange={(value) => list.setFilter("status", value)}
          />
        </div>
        <PagedTable
          label="Complaints"
          query={query}
          list={list}
          filters={{ severity, status }}
          columns={columns}
          onOpenRow={(complaint) =>
            navigate(dialogPath(complaint), { state: dialogState })
          }
          empty={{
            icon: FlagIcon,
            title: "No complaints yet",
            description:
              "Complaints raised in chat or by your team will show here.",
            action: newComplaintLink,
          }}
        />
      </div>
      {complaintId && (
        <ComplaintDialog key={complaintId} complaintId={complaintId} />
      )}
    </PortalPage>
  )
}
