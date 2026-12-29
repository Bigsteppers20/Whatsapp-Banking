import type { NavigationItem } from "@/components/layout/navigation"
import { PortalPage } from "@/components/layout/portal-page"
import { Card } from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

/** Stands in for pages that are designed but not built yet. */
export function PlaceholderPage({
  item,
  group,
}: {
  item: NavigationItem
  group: string
}) {
  const title = item.title ?? item.label
  const Icon = item.icon

  return (
    <PortalPage eyebrow={group} title={title}>
      <Card>
        <Empty className="py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Icon aria-hidden />
            </EmptyMedia>
            <EmptyTitle>This page is not built yet</EmptyTitle>
            <EmptyDescription>
              It is designed and will be added here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </Card>
    </PortalPage>
  )
}
