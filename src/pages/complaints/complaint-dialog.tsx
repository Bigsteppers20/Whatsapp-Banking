import { FileQuestionIcon } from "lucide-react"
import { Navigate, useLocation, useNavigate, useParams } from "react-router"

import type { Complaint } from "@/complaints/types"
import { useComplaint } from "@/complaints/use-complaints"
import { KeyValue } from "@/components/shared/key-value"
import { EmptyState } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { NotFoundError } from "@/lib/errors"
import { formatDateTime } from "@/lib/format"
import { UpdateComplaintForm } from "@/pages/complaints/update-complaint-form"

function Resolution({ complaint }: { complaint: Complaint }) {
  return (
    <>
      <div className="flex flex-col gap-1 rounded-lg bg-muted p-4">
        <p className="text-muted-foreground">Resolution notes</p>
        <p className="font-medium break-words whitespace-pre-wrap">
          {complaint.resolutionNotes}
        </p>
      </div>
      <dl>
        <KeyValue label="Complaint ID">
          <span className="font-mono text-xs">{complaint.id}</span>
        </KeyValue>
        <KeyValue label="Status">
          <StatusBadge tone={statusTone[complaint.status]}>
            {complaint.status}
          </StatusBadge>
        </KeyValue>
        {complaint.resolvedAt && (
          <KeyValue label="Resolved at">
            <span className="font-mono text-xs">
              {formatDateTime(complaint.resolvedAt)}
            </span>
          </KeyValue>
        )}
      </dl>
      <DialogFooter>
        <DialogClose render={<Button />}>Close</DialogClose>
      </DialogFooter>
    </>
  )
}

/**
 * Opens over the list, with its own address:
 * `/complaints/1001` updates it and `/complaints/1001/resolution` shows its notes.
 */
export function ComplaintDialog({ complaintId }: { complaintId: string }) {
  const { dialog } = useParams()
  const navigate = useNavigate()
  const { search: listQuery, state } = useLocation()
  const query = useComplaint(complaintId)
  const complaint = query.data

  const isResolution = dialog === "resolution"
  const listState = { search: state?.search }

  function close() {
    // Someone who followed a link here has no list to go back to.
    if (state?.isOpenedFromList) void navigate(-1)
    else {
      void navigate(`/complaints${listQuery}`, {
        state: listState,
        replace: true,
      })
    }
  }

  const hasNotes = !complaint || complaint.status === "Resolved"
  if (dialog && !(isResolution && hasNotes)) {
    const to = `/complaints/${complaintId}${listQuery}`
    return <Navigate to={to} state={state} replace />
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => !open && close()}
      // A stray click outside must not throw away what was typed.
      disablePointerDismissal={!isResolution}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {isResolution ? "Resolution details" : "Update complaint status"}
          </DialogTitle>
        </DialogHeader>
        {complaint ? (
          isResolution ? (
            <Resolution complaint={complaint} />
          ) : (
            <UpdateComplaintForm complaint={complaint} onDone={close} />
          )
        ) : query.isError ? (
          query.error instanceof NotFoundError ? (
            <EmptyState
              icon={FileQuestionIcon}
              title={`There is no complaint ${complaintId}`}
              description="It may have been deleted."
              action={
                <Button variant="outline" onClick={close}>
                  Back to complaints
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={FileQuestionIcon}
              title="Complaint could not be loaded"
              description="Check your connection and try again."
              action={
                <Button variant="outline" onClick={() => void query.refetch()}>
                  Try again
                </Button>
              }
            />
          )
        ) : (
          <div role="status" aria-label="Loading" className="grid gap-4">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-9" />
            <Skeleton className="h-20" />
            <Skeleton className="h-9" />
            <Skeleton className="h-20" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
