import { useLocation, useNavigate } from "react-router"

import { useCreateCardRequest } from "@/card-requests/use-card-requests"
import { PortalPage } from "@/components/layout/portal-page"
import { getListLink } from "@/hooks/use-list-params"
import { CardRequestForm } from "@/pages/card-requests/card-request-form"

export function CreateCardRequestPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const listLink = getListLink("/card-requests", state)
  const mutation = useCreateCardRequest()

  return (
    <PortalPage
      title="Request new card"
      parents={[{ label: "Card requests", ...listLink }]}
    >
      <CardRequestForm
        cancelLink={listLink}
        submitLabel="Create request"
        pendingLabel="Creating"
        pending={mutation.isPending}
        onSubmit={(input) =>
          mutation.mutate(input, {
            onSuccess: () => void navigate("/card-requests", { replace: true }),
          })
        }
      />
    </PortalPage>
  )
}
