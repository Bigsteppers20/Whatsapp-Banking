import type { ComponentType } from "react"
import { Navigate, useNavigate, useParams } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { SectionTabs } from "@/components/shared/section-tabs"
import { TabsContent } from "@/components/ui/tabs"
import { GeneralTab } from "@/pages/settings/general-tab"
import { KnowledgeTab } from "@/pages/settings/knowledge-tab"
import { SecurityTab } from "@/pages/settings/security-tab"
import { WorkingHoursTab } from "@/pages/settings/working-hours-tab"

const GENERAL = "general"

/** `value` is the last part of the address, except for the first tab. */
const tabs: { value: string; label: string; Content: ComponentType }[] = [
  { value: GENERAL, label: "General", Content: GeneralTab },
  { value: "security", label: "Security", Content: SecurityTab },
  { value: "working-hours", label: "Working hours", Content: WorkingHoursTab },
  { value: "knowledge-base", label: "Knowledge base", Content: KnowledgeTab },
]

export function SettingsPage() {
  const { tab = GENERAL } = useParams()
  const navigate = useNavigate()

  if (!tabs.some(({ value }) => value === tab)) {
    return <Navigate to="/settings" replace />
  }

  return (
    <PortalPage eyebrow="Access" title="Settings">
      <SectionTabs
        label="Settings"
        tabs={tabs}
        value={tab}
        onChange={(value) =>
          navigate(value === GENERAL ? "/settings" : `/settings/${value}`)
        }
      >
        {tabs.map(({ value, Content }) => (
          <TabsContent key={value} value={value}>
            <Content />
          </TabsContent>
        ))}
      </SectionTabs>
    </PortalPage>
  )
}
