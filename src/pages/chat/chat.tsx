import { SmartphoneIcon } from "lucide-react"
import { useNavigate } from "react-router"

import { useCustomerPhone } from "@/components/layout/customer-phone-context"
import { PortalPage } from "@/components/layout/portal-page"
import { SectionTabs } from "@/components/shared/section-tabs"
import { Button } from "@/components/ui/button"
import { TabsContent } from "@/components/ui/tabs"
import { isDemo } from "@/lib/demo-mode"
import { ActiveChats } from "@/pages/chat/active-chats"
import { Escalations } from "@/pages/chat/escalations"

const tabs = [
  { value: "chats", label: "Active chats", path: "/chat" },
  { value: "escalations", label: "Escalations", path: "/chat/escalations" },
] as const

export function ChatPage({ tab }: { tab: (typeof tabs)[number]["value"] }) {
  const navigate = useNavigate()
  const { openPhone } = useCustomerPhone()

  return (
    <PortalPage
      eyebrow="Operate"
      title="Chat"
      actions={
        isDemo && (
          <Button variant="outline" onClick={openPhone}>
            <SmartphoneIcon aria-hidden />
            Open customer phone
          </Button>
        )
      }
    >
      <SectionTabs
        label="Chat"
        tabs={tabs}
        value={tab}
        onChange={(value) => {
          const next = tabs.find((item) => item.value === value)
          if (next) void navigate(next.path)
        }}
      >
        <TabsContent value="chats">
          <ActiveChats />
        </TabsContent>
        <TabsContent value="escalations">
          <Escalations />
        </TabsContent>
      </SectionTabs>
    </PortalPage>
  )
}
