import { useState, type FormEvent } from "react"
import { useLocation, useNavigate } from "react-router"
import { ClockIcon, MapPinIcon, NavigationIcon, PhoneIcon } from "lucide-react"

import { useCreateBranch } from "@/branches/use-branches"
import { PortalPage } from "@/components/layout/portal-page"
import { FieldRow, FormCard, FormSection } from "@/components/shared/form-card"
import { PhoneField } from "@/components/shared/phone-field"
import { SwitchField } from "@/components/shared/switch-field"
import { TextField } from "@/components/shared/text-field"
import { getListLink } from "@/hooks/use-list-params"
import { focusFirstError } from "@/lib/form"
import type { DayHours } from "@/lib/working-hours"
import { readBranch, type BranchErrors } from "@/pages/branches/branch-form"
import { WorkingHoursField } from "@/pages/branches/working-hours-field"

export function CreateBranchPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const listLink = getListLink("/branches", state)
  const mutation = useCreateBranch()
  const [hours, setHours] = useState<DayHours[] | null>(null)
  const [errors, setErrors] = useState<BranchErrors & { hours?: string }>({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const { details, errors: branchErrors } = readBranch(
      new FormData(event.currentTarget)
    )
    const nextErrors = {
      ...branchErrors,
      hours: hours ? undefined : "Set the working hours",
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors) || !hours) return

    mutation.mutate(
      { ...details, hours },
      { onSuccess: () => void navigate("/branches", { replace: true }) }
    )
  }

  return (
    <PortalPage
      title="Create new branch"
      parents={[{ label: "Branch list", ...listLink }]}
    >
      <FormCard
        errors={errors}
        cancelLink={listLink}
        submitLabel="Create branch"
        pendingLabel="Creating"
        pending={mutation.isPending}
        onSubmit={handleSubmit}
      >
        <FormSection icon={MapPinIcon} title="Branch">
          <FieldRow>
            <TextField
              id="name"
              label="Branch name"
              placeholder="Enter branch name"
              autoComplete="off"
              error={errors.name}
            />
            <TextField
              id="services"
              label="Services offered"
              placeholder="Loans, Deposits, Mobile banking, etc."
              hint="Enter services separated by commas"
              autoComplete="off"
              error={errors.services}
            />
          </FieldRow>
        </FormSection>
        <FormSection icon={NavigationIcon} title="Location">
          <FieldRow>
            <TextField
              id="address"
              label="Address"
              placeholder="Enter branch address"
              autoComplete="off"
              error={errors.address}
            />
            <TextField
              id="city"
              label="City"
              placeholder="Enter city name"
              autoComplete="off"
              error={errors.city}
            />
            <TextField
              id="latitude"
              label="Latitude"
              placeholder="5.55000"
              autoComplete="off"
              error={errors.latitude}
            />
            <TextField
              id="longitude"
              label="Longitude"
              placeholder="-0.20000"
              autoComplete="off"
              error={errors.longitude}
            />
          </FieldRow>
        </FormSection>
        <FormSection icon={PhoneIcon} title="Contact">
          <FieldRow>
            <TextField
              id="email"
              label="Branch email"
              type="email"
              placeholder="Enter branch email"
              autoComplete="off"
              error={errors.email}
            />
            <PhoneField
              id="phone"
              label="Branch phone number"
              error={errors.phone}
            />
          </FieldRow>
        </FormSection>
        <FormSection icon={ClockIcon} title="Availability">
          <FieldRow>
            <WorkingHoursField
              id="hours"
              value={hours}
              onChange={(next) => {
                setHours(next)
                setErrors({ ...errors, hours: undefined })
              }}
              error={errors.hours}
            />
            <SwitchField
              id="isActive"
              label="Branch is active"
              defaultChecked
            />
          </FieldRow>
        </FormSection>
      </FormCard>
    </PortalPage>
  )
}
