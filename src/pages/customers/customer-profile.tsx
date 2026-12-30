import type { ComponentType } from "react"
import { UserXIcon } from "lucide-react"
import { Navigate, useLocation, useNavigate, useParams } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { PersonAvatar } from "@/components/shared/person-avatar"
import { RecordState } from "@/components/shared/record-state"
import { SectionTabs } from "@/components/shared/section-tabs"
import { TabsContent } from "@/components/ui/tabs"
import { getCustomerLabel, type Customer } from "@/customers/types"
import { useCustomer } from "@/customers/use-customers"
import { getListLink } from "@/hooks/use-list-params"
import { formatDateTime } from "@/lib/format"
import { AppointmentsTab } from "@/pages/customers/appointments-tab"
import { ChatsTab } from "@/pages/customers/chats-tab"
import {
  CardRequestsTab,
  ComplaintsTab,
  EscalationsTab,
} from "@/pages/customers/history-tabs"
import { InformationTab } from "@/pages/customers/information-tab"

const INFORMATION = "information"

/** `value` is the last part of the address, except for the first tab. */
const tabs: {
  value: string
  label: string
  Content: ComponentType<{ customer: Customer }>
}[] = [
  {
    value: INFORMATION,
    label: "Customer information",
    Content: InformationTab,
  },
  { value: "chats", label: "Chats", Content: ChatsTab },
  { value: "escalations", label: "Escalations", Content: EscalationsTab },
  { value: "complaints", label: "Complaints", Content: ComplaintsTab },
  { value: "appointments", label: "Appointments", Content: AppointmentsTab },
  { value: "card-requests", label: "Card requests", Content: CardRequestsTab },
]

function Presence({ customer }: { customer: Customer }) {
  if (customer.online) {
    return (
      <span className="flex items-center gap-2">
        <span aria-hidden className="size-2 rounded-full bg-ok" />
        Online
      </span>
    )
  }
  if (!customer.lastOnlineAt) return null
  return <>Last online: {formatDateTime(customer.lastOnlineAt)}</>
}

export function CustomerProfilePage() {
  const { customerId = "", tab = INFORMATION } = useParams()
  const navigate = useNavigate()
  const { state } = useLocation()
  const query = useCustomer(customerId)
  const customer = query.data

  const listLink = { label: "Customers", ...getListLink("/customers", state) }
  const profilePath = `/customers/${customerId}`

  if (!tabs.some(({ value }) => value === tab)) {
    return <Navigate to={profilePath} state={state} replace />
  }

  if (!customer) {
    return (
      <RecordState
        query={query}
        record="customer"
        icon={UserXIcon}
        listLink={listLink}
      />
    )
  }

  return (
    <PortalPage
      title={getCustomerLabel(customer)}
      media={
        <PersonAvatar
          name={getCustomerLabel(customer)}
          className="size-14 [&>span]:text-lg"
        />
      }
      subtitle={<Presence customer={customer} />}
      parents={[listLink]}
    >
      <SectionTabs
        label="Customer"
        tabs={tabs}
        value={tab}
        onChange={(value) =>
          // Replaces the entry, so Back leaves the profile in one step.
          navigate(
            value === INFORMATION ? profilePath : `${profilePath}/${value}`,
            { state, replace: true }
          )
        }
      >
        {tabs.map(({ value, Content }) => (
          <TabsContent key={value} value={value}>
            <Content customer={customer} />
          </TabsContent>
        ))}
      </SectionTabs>
    </PortalPage>
  )
}
