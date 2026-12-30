import {
  CalendarIcon,
  CircleXIcon,
  PlusIcon,
  Trash2Icon,
  UserIcon,
} from "lucide-react"
import { Link } from "react-router"

import {
  appointmentStatuses,
  appointmentTypes,
  isUpcoming,
  type Appointment,
} from "@/appointments/types"
import {
  getAppointmentLabel,
  useAppointmentList,
  useCancelAppointment,
  useDeleteAppointment,
} from "@/appointments/use-appointments"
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
import { formatDate, formatTime } from "@/lib/format"

/** Tells rows for the same person apart for screen readers. */
function getSubject(appointment: Appointment) {
  return `${getAppointmentLabel(appointment)}, ${formatDate(appointment.startsAt)}`
}

/** "an investment advisory", "a credit card" */
function getTypePhrase({ type }: Appointment) {
  return `${/^[aeiou]/i.test(type) ? "an" : "a"} ${type.toLowerCase()}`
}

function CancelButton({ appointment }: { appointment: Appointment }) {
  const { mutateAsync: cancel } = useCancelAppointment(appointment)
  const { startsAt } = appointment

  return (
    <ConfirmDialog
      trigger={
        <IconButton
          icon={CircleXIcon}
          label="Cancel appointment"
          subject={getSubject(appointment)}
        />
      }
      title="Cancel appointment?"
      description={`${getAppointmentLabel(appointment)} has ${getTypePhrase(appointment)} appointment on ${formatDate(startsAt)} at ${formatTime(startsAt)}.`}
      action="Cancel appointment"
      pendingAction="Cancelling"
      cancelLabel="Keep appointment"
      isDestructive
      onConfirm={() => cancel()}
    />
  )
}

function DeleteButton({ appointment }: { appointment: Appointment }) {
  const { mutateAsync: deleteAppointment } = useDeleteAppointment(appointment)

  return (
    <ConfirmDialog
      trigger={
        <IconButton
          icon={Trash2Icon}
          label="Delete"
          subject={getSubject(appointment)}
          className="text-destructive hover:text-destructive"
        />
      }
      title="Delete appointment?"
      description={`The appointment for ${getAppointmentLabel(appointment)} will be removed from this list. This cannot be undone.`}
      action="Delete appointment"
      pendingAction="Deleting"
      isDestructive
      onConfirm={() => deleteAppointment()}
    />
  )
}

const columns: Column<Appointment>[] = [
  {
    header: "Customer name",
    isRowName: true,
    cell: ({ customerId, customerName }) => {
      const name = customerName ?? (
        <span className="font-normal text-muted-foreground">No name</span>
      )
      return customerId ? (
        <TextLink to={`/customers/${customerId}/appointments`}>{name}</TextLink>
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
    header: "Date",
    isSortedDescending: true,
    cell: ({ startsAt }) => (
      <span className="tabular-nums">{formatDate(startsAt)}</span>
    ),
  },
  {
    header: "Time",
    cell: ({ startsAt }) => (
      <span className="font-mono text-xs">{formatTime(startsAt)}</span>
    ),
  },
  { header: "Type", cell: ({ type }) => type },
  {
    header: "Status",
    cell: ({ status }) => (
      <StatusBadge tone={statusTone[status]}>{status}</StatusBadge>
    ),
  },
  {
    header: "Purpose",
    cell: ({ purpose }) => (
      <p className="line-clamp-2 max-w-64 min-w-28 whitespace-normal">
        {purpose || "–"}
      </p>
    ),
  },
  {
    header: "Actions",
    align: "right",
    cell: (appointment) => (
      <div className="-mr-2 flex justify-end">
        {appointment.customerId && (
          <IconLink
            icon={UserIcon}
            label="View customer"
            subject={getSubject(appointment)}
            to={`/customers/${appointment.customerId}`}
          />
        )}
        {isUpcoming(appointment) && <CancelButton appointment={appointment} />}
        <DeleteButton appointment={appointment} />
      </div>
    ),
  },
]

export function AppointmentsPage() {
  const list = useListParams()
  const { search, page, pageSize } = list
  const type = list.getFilter("type", appointmentTypes)
  const status = list.getFilter("status", appointmentStatuses)
  const query = useAppointmentList({ search, type, status, page, pageSize })

  const scheduleLink = (
    <Link
      to="/appointments/new"
      state={list.linkState}
      className={buttonVariants()}
    >
      <PlusIcon aria-hidden />
      Schedule appointment
    </Link>
  )

  return (
    <PortalPage eyebrow="Operate" title="Appointments" actions={scheduleLink}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2">
          <SearchField
            label="Search appointments"
            value={list.searchText}
            onChange={list.setSearchText}
          />
          <FilterSelect
            label="Type"
            allLabel="All types"
            options={appointmentTypes}
            value={type}
            onChange={(value) => list.setFilter("type", value)}
          />
          <FilterSelect
            label="Status"
            allLabel="All statuses"
            options={appointmentStatuses}
            value={status}
            onChange={(value) => list.setFilter("status", value)}
          />
        </div>
        <PagedTable
          label="Appointments"
          query={query}
          list={list}
          filters={{ type, status }}
          columns={columns}
          empty={{
            icon: CalendarIcon,
            title: "No appointments yet",
            description:
              "Bookings made in chat or by your team will show here.",
            action: scheduleLink,
          }}
        />
      </div>
    </PortalPage>
  )
}
