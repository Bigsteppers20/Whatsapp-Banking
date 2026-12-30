import { useLocation, useNavigate, useParams } from "react-router"

import type { CardRequest } from "@/card-requests/types"
import {
  useCardRequest,
  useUpdateCardRequest,
} from "@/card-requests/use-card-requests"
import { PortalPage } from "@/components/layout/portal-page"
import type { PageLink } from "@/components/layout/toolbar"
import { RecordState } from "@/components/shared/record-state"
import { getListLink } from "@/hooks/use-list-params"
import { CardRequestForm } from "@/pages/card-requests/card-request-form"

function EditCardRequest({
  request,
  listLink,
}: {
  request: CardRequest
  listLink: PageLink
}) {
  const navigate = useNavigate()
  const { state } = useLocation()
  const mutation = useUpdateCardRequest(request)
  const detailLink = { to: `/card-requests/${request.id}`, state }

  return (
    <PortalPage
      title="Edit card request"
      parents={[listLink, { label: "Card request details", ...detailLink }]}
    >
      <CardRequestForm
        initial={request}
        cancelLink={detailLink}
        submitLabel="Save changes"
        pendingLabel="Saving"
        pending={mutation.isPending}
        onSubmit={(input) =>
          mutation.mutate(input, {
            onSuccess: () =>
              void navigate(listLink.to, {
                state: listLink.state,
                replace: true,
              }),
          })
        }
      />
    </PortalPage>
  )
}

export function EditCardRequestPage() {
  const { requestId = "" } = useParams()
  const { state } = useLocation()
  const query = useCardRequest(requestId)
  const listLink = {
    label: "Card requests",
    ...getListLink("/card-requests", state),
  }

  return query.data ? (
    <EditCardRequest request={query.data} listLink={listLink} />
  ) : (
    <RecordState query={query} record="card request" listLink={listLink} />
  )
}
