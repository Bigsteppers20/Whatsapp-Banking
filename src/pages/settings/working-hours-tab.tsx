import { useState } from "react"
import { ClockIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Link } from "react-router"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DataTable, type Column } from "@/components/shared/data-table"
import { IconButton } from "@/components/shared/icon-button"
import { EmptyState, Loadable, TableSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { H3 } from "@/components/typography"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { EditHoursForm } from "@/pages/settings/edit-hours-form"
import type { WorkingDay } from "@/settings/types"
import { useDeleteHours, useWorkingHours } from "@/settings/use-settings"

function EditButton({ hours }: { hours: WorkingDay }) {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <IconButton icon={PencilIcon} label="Edit" subject={hours.day} />
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit working hours</DialogTitle>
        </DialogHeader>
        <EditHoursForm hours={hours} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function DeleteButton({ day }: Pick<WorkingDay, "day">) {
  const { mutateAsync: deleteHours } = useDeleteHours(day)

  return (
    <ConfirmDialog
      trigger={
        <IconButton
          icon={Trash2Icon}
          label="Delete"
          subject={day}
          className="text-destructive hover:text-destructive"
        />
      }
      title="Delete working hours?"
      description={`The hours for ${day} will be removed.`}
      action="Delete hours"
      pendingAction="Deleting"
      isDestructive
      onConfirm={() => deleteHours()}
    />
  )
}

function Time({ value }: { value: string }) {
  return <span className="tabular-nums">{value || "–"}</span>
}

const columns: Column<WorkingDay & { id: string }>[] = [
  { header: "Day", isRowName: true, cell: ({ day }) => day },
  { header: "Opening time", cell: ({ opensAt }) => <Time value={opensAt} /> },
  { header: "Closing time", cell: ({ closesAt }) => <Time value={closesAt} /> },
  {
    header: "Status",
    cell: ({ isOpen }) => {
      const word = isOpen ? "Open" : "Closed"
      return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
    },
  },
  {
    header: "Closure reason",
    cell: ({ closureReason }) => closureReason || "–",
  },
  {
    header: "Actions",
    align: "right",
    cell: (hours) => (
      <div className="-mr-2 flex justify-end">
        <EditButton hours={hours} />
        <DeleteButton day={hours.day} />
      </div>
    ),
  },
]

export function WorkingHoursTab() {
  const query = useWorkingHours()

  const addLink = (
    <Link to="/settings/working-hours/new" className={buttonVariants()}>
      <PlusIcon aria-hidden />
      Add working hours
    </Link>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <H3>Working hours settings</H3>
        {addLink}
      </div>
      <Loadable
        query={query}
        skeleton={<TableSkeleton rows={7} />}
        errorTitle="Working hours could not be loaded"
      >
        {(week) => (
          <Card className="gap-0 py-0">
            {week.length > 0 ? (
              <DataTable
                label="Working hours"
                columns={columns}
                rows={week.map((hours) => ({ ...hours, id: hours.day }))}
              />
            ) : (
              <EmptyState
                isAwaiting
                icon={ClockIcon}
                title="No working hours yet"
                description="Add your hours so customers know when they can expect responses."
              />
            )}
          </Card>
        )}
      </Loadable>
    </div>
  )
}
