import { useNavigate } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { SectionTabs } from "@/components/shared/section-tabs"
import { TabsContent } from "@/components/ui/tabs"
import { ActiveChats } from "@/pages/chat/active-chats"
import { Escalations } from "@/pages/chat/escalations"

const tabs = [
  { value: "chats", label: "Active chats", path: "/chat" },
  { value: "escalations", label: "Escalations", path: "/chat/escalations" },
] as const

export function ChatPage({ tab }: { tab: (typeof tabs)[number]["value"] }) {
  const navigate = useNavigate()

  return (
    <PortalPage eyebrow="Operate" title="Chat">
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
