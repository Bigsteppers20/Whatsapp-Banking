import { useState } from "react"
import {
  CheckIcon,
  CreditCardIcon,
  PencilIcon,
  UserIcon,
  XIcon,
} from "lucide-react"
import { Link, useLocation, useParams } from "react-router"

import type { CardRequest } from "@/card-requests/types"
import {
  getRequesterLabel,
  useCardRequest,
  useDecideCardRequest,
} from "@/card-requests/use-card-requests"
import { PortalPage } from "@/components/layout/portal-page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DetailsCard } from "@/components/shared/details-card"
import { IconTile } from "@/components/shared/icon-tile"
import { KeyValue } from "@/components/shared/key-value"
import { RecordState } from "@/components/shared/record-state"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { TextAreaField } from "@/components/shared/text-field"
import { TextLink } from "@/components/shared/text-link"
import { H4 } from "@/components/typography"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getListLink } from "@/hooks/use-list-params"
import { formatMoney } from "@/lib/format"

function DecisionButtons({ request }: { request: CardRequest }) {
  const { mutateAsync: decide } = useDecideCardRequest(request.id)
  const [reason, setReason] = useState("")
  const outcome = `${getRequesterLabel(request)} will get a message that the ${request.cardType.toLowerCase()} request is`

  return (
    <>
      <ConfirmDialog
        trigger={
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive"
          >
            <XIcon aria-hidden />
            Reject request
          </Button>
        }
        title="Reject card request?"
        description={`${outcome} rejected.`}
        action="Reject request"
        pendingAction="Rejecting"
        isDestructive
        onConfirm={() => decide({ status: "Rejected", reason: reason.trim() })}
      >
        <TextAreaField
          id="reason"
          label="Reason (optional)"
          placeholder="Enter a reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </ConfirmDialog>
      <ConfirmDialog
        trigger={
          <Button>
            <CheckIcon aria-hidden />
            Approve request
          </Button>
        }
        title="Approve card request?"
        description={`${outcome} approved.`}
        action="Approve request"
        pendingAction="Approving"
        onConfirm={() => decide({ status: "Approved" })}
      />
    </>
  )
}

export function CardRequestDetailPage() {
  const { requestId = "" } = useParams()
  const { state } = useLocation()
  const query = useCardRequest(requestId)
  const request = query.data
  const listLink = {
    label: "Card requests",
    ...getListLink("/card-requests", state),
  }

  if (!request) {
    return (
      <RecordState query={query} record="card request" listLink={listLink} />
    )
  }

  const { status, customerId, rejectionReason } = request

  return (
    <PortalPage
      title="Card request details"
      media={<IconTile icon={CreditCardIcon} className="size-14 rounded-xl" />}
      subtitle="Manage and view card request information"
      parents={[listLink]}
    >
      <div className="flex flex-col gap-4">
        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <H4>Request status</H4>
              <StatusBadge tone={statusTone[status]}>{status}</StatusBadge>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to={`/card-requests/${requestId}/edit`}
                state={state}
                className={buttonVariants({ variant: "outline" })}
              >
                <PencilIcon aria-hidden />
                Edit
              </Link>
              {status === "Pending" && <DecisionButtons request={request} />}
            </div>
          </CardContent>
        </Card>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <DetailsCard icon={UserIcon} title="Customer information">
            <KeyValue label="Full name">
              {customerId ? (
                <TextLink to={`/customers/${customerId}`}>
                  {request.customerName ?? "No name"}
                </TextLink>
              ) : (
                (request.customerName ?? "No name")
              )}
            </KeyValue>
            <KeyValue label="Phone number">
              <span className="tabular-nums">{request.phone}</span>
            </KeyValue>
          </DetailsCard>
          <DetailsCard icon={CreditCardIcon} title="Card details">
            <KeyValue label="Card type">{request.cardType}</KeyValue>
            <KeyValue label="Monthly income">
              <span className="tabular-nums">
                {formatMoney(request.monthlyIncome)}
              </span>
            </KeyValue>
            <KeyValue label="Employment status">
              {request.employmentStatus}
            </KeyValue>
            <KeyValue label="Platform">{request.platform}</KeyValue>
            {rejectionReason && (
              <KeyValue label="Rejection reason">{rejectionReason}</KeyValue>
            )}
          </DetailsCard>
        </div>
      </div>
    </PortalPage>
  )
}
