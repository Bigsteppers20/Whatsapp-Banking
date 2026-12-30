import {
  CreditCardIcon,
  FlagIcon,
  HeadsetIcon,
  type LucideIcon,
} from "lucide-react"

import { cardRequestsApi } from "@/card-requests/card-requests-api"
import type { CardRequest } from "@/card-requests/types"
import { complaintsApi } from "@/complaints/complaints-api"
import type { Complaint } from "@/complaints/types"
import { DataTable, type Column } from "@/components/shared/data-table"
import { Loadable, TableSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { Card } from "@/components/ui/card"
import { customersApi } from "@/customers/customers-api"
import type { Customer, Escalation } from "@/customers/types"
import { useCustomerHistory } from "@/customers/use-customers"
import { formatDate, formatDateTime } from "@/lib/format"
import { NoRecords } from "@/pages/customers/no-records"

/** A tab that is one table of records. */
function HistoryTable<T extends { id: string }>({
  customer,
  records,
  icon,
  load,
  columns,
}: {
  customer: Customer
  /** Plural and lower case, such as "card requests". */
  records: string
  icon: LucideIcon
  load: (customerId: string) => Promise<T[]>
  columns: Column<T>[]
}) {
  const query = useCustomerHistory(records, customer.id, load)
  const title = records.charAt(0).toUpperCase() + records.slice(1)

  return (
    <Loadable
      query={query}
      skeleton={<TableSkeleton rows={3} />}
      errorTitle={`${title} could not be loaded`}
    >
      {(rows) =>
        rows.length > 0 ? (
          <Card className="py-0">
            <DataTable label={title} columns={columns} rows={rows} />
          </Card>
        ) : (
          <NoRecords icon={icon} records={records} customer={customer} />
        )
      }
    </Loadable>
  )
}

function Timestamp({ iso }: { iso: string }) {
  return <span className="font-mono text-xs">{formatDateTime(iso)}</span>
}

const escalationColumns: Column<Escalation>[] = [
  { header: "Platform", isRowName: true, cell: (row) => row.platform },
  {
    header: "Execution time (ms)",
    align: "right",
    cell: (row) => (
      <span className="tabular-nums">
        {row.executionTimeMs.toLocaleString("en")}
      </span>
    ),
  },
  { header: "Date", cell: (row) => <Timestamp iso={row.createdAt} /> },
  {
    header: "Result",
    cell: (row) => (
      <StatusBadge tone={statusTone[row.result]}>{row.result}</StatusBadge>
    ),
  },
]

export function EscalationsTab({ customer }: { customer: Customer }) {
  return (
    <HistoryTable
      customer={customer}
      records="escalations"
      icon={HeadsetIcon}
      load={customersApi.getEscalations}
      columns={escalationColumns}
    />
  )
}

const complaintColumns: Column<Complaint>[] = [
  {
    header: "Complaint ID",
    isRowName: true,
    cell: (row) => <span className="font-mono text-xs">{row.id}</span>,
  },
  { header: "Description", cell: (row) => row.description },
  {
    header: "Severity",
    cell: (row) => (
      <StatusBadge tone={statusTone[row.severity]}>{row.severity}</StatusBadge>
    ),
  },
  {
    header: "Status",
    cell: (row) => (
      <StatusBadge tone={statusTone[row.status]}>{row.status}</StatusBadge>
    ),
  },
  { header: "Created at", cell: (row) => <Timestamp iso={row.createdAt} /> },
]

export function ComplaintsTab({ customer }: { customer: Customer }) {
  return (
    <HistoryTable
      customer={customer}
      records="complaints"
      icon={FlagIcon}
      load={complaintsApi.listForCustomer}
      columns={complaintColumns}
    />
  )
}

const cardRequestColumns: Column<CardRequest>[] = [
  { header: "Card type", isRowName: true, cell: (row) => row.cardType },
  { header: "Employment status", cell: (row) => row.employmentStatus },
  {
    header: "Status",
    cell: (row) => (
      <StatusBadge tone={statusTone[row.status]}>{row.status}</StatusBadge>
    ),
  },
  { header: "Requested", cell: (row) => formatDate(row.requestedAt) },
]

export function CardRequestsTab({ customer }: { customer: Customer }) {
  return (
    <HistoryTable
      customer={customer}
      records="card requests"
      icon={CreditCardIcon}
      load={cardRequestsApi.listForCustomer}
      columns={cardRequestColumns}
    />
  )
}
