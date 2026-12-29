import { useEffect, useRef, type ComponentType } from "react"
import { UserXIcon } from "lucide-react"
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { EmptyState, LoadError, PageSkeleton } from "@/components/shared/states"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CustomerNotFoundError,
  getCustomerLabel,
  type Customer,
} from "@/customers/types"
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

  const tabsRef = useRef<HTMLDivElement>(null)
  const isLoaded = customer !== undefined

  // On narrow screens the open tab can start out of view.
  useEffect(() => {
    tabsRef.current
      ?.querySelector("[aria-selected=true]")
      ?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [tab, isLoaded])

  const parents = [{ label: "Customers", ...getListLink("/customers", state) }]
  const profilePath = `/customers/${customerId}`

  if (!tabs.some(({ value }) => value === tab)) {
    return <Navigate to={profilePath} state={state} replace />
  }

  if (!customer) {
    const notFound = query.error instanceof CustomerNotFoundError
    return (
      <PortalPage
        title={notFound ? "Customer not found" : "Customer"}
        parents={parents}
      >
        {notFound ? (
          <Card className="py-0">
            <EmptyState
              icon={UserXIcon}
              title="There is no customer at this address"
              description="Check the link, or find the customer in the list."
              action={
                <Link
                  to="/customers"
                  className={buttonVariants({ variant: "outline" })}
                >
                  Back to customers
                </Link>
              }
            />
          </Card>
        ) : query.isError ? (
          <LoadError
            title="Customer could not be loaded"
            onRetry={() => void query.refetch()}
          />
        ) : (
          <PageSkeleton />
        )}
      </PortalPage>
    )
  }

  return (
    <PortalPage
      title={getCustomerLabel(customer)}
      subtitle={<Presence customer={customer} />}
      parents={parents}
    >
      <Tabs
        className="gap-6"
        value={tab}
        onValueChange={(value) =>
          // Replaces the entry, so Back leaves the profile in one step.
          navigate(
            value === INFORMATION ? profilePath : `${profilePath}/${value}`,
            { state, replace: true }
          )
        }
      >
        {/* Scrolls sideways on narrow screens. */}
        <div ref={tabsRef} className="overflow-x-auto border-b">
          <TabsList variant="line" aria-label="Customer" className="gap-4 px-0">
            {tabs.map(({ value, label }) => (
              <TabsTrigger
                key={value}
                value={value}
                className="after:bg-primary group-data-horizontal/tabs:after:-bottom-[3px]"
              >
                {label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {tabs.map(({ value, Content }) => (
          <TabsContent key={value} value={value}>
            <Content customer={customer} />
          </TabsContent>
        ))}
      </Tabs>
    </PortalPage>
  )
}
