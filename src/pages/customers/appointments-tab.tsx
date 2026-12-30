import { useState } from "react"
import { CalendarDaysIcon, SearchXIcon } from "lucide-react"

import { appointmentsApi } from "@/appointments/appointments-api"
import {
  appointmentStatuses,
  appointmentTypes,
  type Appointment,
} from "@/appointments/types"
import { DataTable, type Column } from "@/components/shared/data-table"
import { FilterSelect } from "@/components/shared/filter-select"
import { SearchField } from "@/components/shared/search-field"
import { EmptyState, Loadable, TableSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { TablePagination } from "@/components/shared/table-pagination"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { platforms, type Customer } from "@/customers/types"
import { useCustomerHistory } from "@/customers/use-customers"
import { formatDate, formatTime } from "@/lib/format"
import { NoRecords } from "@/pages/customers/no-records"

const columns: Column<Appointment>[] = [
  { header: "Type", isRowName: true, cell: (row) => row.type },
  {
    header: "Status",
    cell: (row) => (
      <StatusBadge tone={statusTone[row.status]}>{row.status}</StatusBadge>
    ),
  },
  { header: "Platform", cell: (row) => row.platform ?? "–" },
  { header: "Date", cell: (row) => formatDate(row.startsAt) },
  {
    header: "Time",
    cell: (row) => (
      <span className="font-mono text-xs">{formatTime(row.startsAt)}</span>
    ),
  },
]

type Filters = {
  search: string
  type: Appointment["type"] | null
  platform: Appointment["platform"] | null
  status: Appointment["status"] | null
}

const noFilters: Filters = {
  search: "",
  type: null,
  platform: null,
  status: null,
}

function matches(row: Appointment, filters: Filters) {
  const text = [row.type, row.platform, row.status, formatDate(row.startsAt)]
    .join(" ")
    .toLowerCase()
  return (
    text.includes(filters.search.trim().toLowerCase()) &&
    (!filters.type || row.type === filters.type) &&
    (!filters.platform || row.platform === filters.platform) &&
    (!filters.status || row.status === filters.status)
  )
}

function AppointmentsTable({ appointments }: { appointments: Appointment[] }) {
  const [filters, setFilters] = useState(noFilters)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const found = appointments.filter((row) => matches(row, filters))
  const rows = found.slice((page - 1) * pageSize, page * pageSize)

  function changeFilters(changes: Partial<Filters>) {
    setFilters({ ...filters, ...changes })
    setPage(1)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">
        <SearchField
          label="Search appointments"
          value={filters.search}
          onChange={(search) => changeFilters({ search })}
        />
        <FilterSelect
          label="Type"
          allLabel="All types"
          options={appointmentTypes}
          value={filters.type}
          onChange={(type) => changeFilters({ type })}
        />
        <FilterSelect
          label="Platform"
          allLabel="All platforms"
          options={platforms}
          value={filters.platform}
          onChange={(platform) => changeFilters({ platform })}
        />
        <FilterSelect
          label="Status"
          allLabel="All statuses"
          options={appointmentStatuses}
          value={filters.status}
          onChange={(status) => changeFilters({ status })}
        />
      </div>
      <Card className="gap-0 py-0">
        {found.length > 0 ? (
          <DataTable label="Appointments" columns={columns} rows={rows} />
        ) : (
          <EmptyState
            icon={SearchXIcon}
            title="No appointments match your search"
            description="Try a different word, or clear the filters."
            action={
              <Button
                variant="outline"
                onClick={() => changeFilters(noFilters)}
              >
                Clear filters
              </Button>
            }
          />
        )}
        <TablePagination
          page={page}
          pageSize={pageSize}
          total={found.length}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      </Card>
    </div>
  )
}

export function AppointmentsTab({ customer }: { customer: Customer }) {
  const query = useCustomerHistory(
    "appointments",
    customer.id,
    appointmentsApi.listForCustomer
  )

  return (
    <Loadable
      query={query}
      skeleton={<TableSkeleton rows={3} />}
      errorTitle="Appointments could not be loaded"
    >
      {(appointments) =>
        appointments.length > 0 ? (
          <AppointmentsTable appointments={appointments} />
        ) : (
          <NoRecords
            icon={CalendarDaysIcon}
            records="appointments"
            customer={customer}
          />
        )
      }
    </Loadable>
  )
}
