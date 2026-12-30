import {
  ListChecksIcon,
  MapPinIcon,
  PencilIcon,
  PhoneIcon,
  Trash2Icon,
} from "lucide-react"
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router"

import { formatCoordinates, type Branch } from "@/branches/types"
import { useBranch, useDeleteBranch } from "@/branches/use-branches"
import { PortalPage } from "@/components/layout/portal-page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DetailsCard } from "@/components/shared/details-card"
import { IconTile } from "@/components/shared/icon-tile"
import { KeyValue } from "@/components/shared/key-value"
import { RecordState } from "@/components/shared/record-state"
import { SectionHeader } from "@/components/shared/section-header"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getListLink } from "@/hooks/use-list-params"
import { EditBranchDialog } from "@/pages/branches/edit-branch-dialog"

function DeleteBranchButton({
  branch,
  onDeleted,
}: {
  branch: Branch
  onDeleted: () => void
}) {
  const { mutateAsync: deleteBranch } = useDeleteBranch(branch)

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="outline"
          className="text-destructive hover:text-destructive"
        >
          <Trash2Icon aria-hidden />
          Delete
        </Button>
      }
      title="Delete branch?"
      description={`${branch.name} will be removed and the assistant will stop suggesting it to customers. This cannot be undone.`}
      action="Delete branch"
      pendingAction="Deleting"
      isDestructive
      onConfirm={async () => {
        await deleteBranch()
        onDeleted()
      }}
    />
  )
}

/** `/branches/1` shows a branch and `/branches/1/edit` edits it on top. */
export function BranchDetailPage() {
  const { branchId = "", dialog } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const query = useBranch(branchId)
  const branch = query.data
  const listLink = { label: "Branch list", ...getListLink("/branches", state) }
  const branchPath = `/branches/${branchId}`

  if (dialog && dialog !== "edit") {
    return <Navigate to={branchPath} state={state} replace />
  }

  if (!branch) {
    return <RecordState query={query} record="branch" listLink={listLink} />
  }

  const status = branch.isActive ? "Active" : "Inactive"

  function closeEdit() {
    // Someone who followed a link here has no branch page to go back to.
    if (state?.isOpenedFromBranch) void navigate(-1)
    else void navigate(branchPath, { state, replace: true })
  }

  return (
    <PortalPage
      title={branch.name}
      media={<IconTile icon={MapPinIcon} className="size-14 rounded-xl" />}
      subtitle="Manage and view branch information"
      parents={[listLink]}
      actions={
        <>
          <DeleteBranchButton
            branch={branch}
            onDeleted={() =>
              void navigate(listLink.to, {
                state: listLink.state,
                replace: true,
              })
            }
          />
          <Link
            to={`${branchPath}/edit`}
            state={{ ...state, isOpenedFromBranch: true }}
            className={buttonVariants()}
          >
            <PencilIcon aria-hidden />
            Edit
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <p className="flex items-center gap-3 text-sm text-muted-foreground">
          <StatusBadge tone={statusTone[status]}>{status}</StatusBadge>
          ID: {branch.id}
        </p>
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <DetailsCard icon={MapPinIcon} title="Location information">
            <KeyValue label="Address">{branch.address}</KeyValue>
            <KeyValue label="City">{branch.city}</KeyValue>
            <KeyValue label="Coordinates">
              <span className="tabular-nums">{formatCoordinates(branch)}</span>
            </KeyValue>
          </DetailsCard>
          <DetailsCard icon={PhoneIcon} title="Contact information">
            <KeyValue label="Phone number">
              <span className="tabular-nums">{branch.phone}</span>
            </KeyValue>
            <KeyValue label="Email">{branch.email}</KeyValue>
          </DetailsCard>
        </div>
        <Card>
          <SectionHeader icon={ListChecksIcon} title="Services" />
          <CardContent>
            <ul className="flex flex-wrap gap-2">
              {branch.services.map((service) => (
                <li key={service}>
                  <StatusBadge tone="neutral">{service}</StatusBadge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
      {dialog && <EditBranchDialog branch={branch} onClose={closeEdit} />}
    </PortalPage>
  )
}
