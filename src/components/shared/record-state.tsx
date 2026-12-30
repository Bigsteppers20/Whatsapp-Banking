import type { UseQueryResult } from "@tanstack/react-query"
import { FileQuestionIcon, type LucideIcon } from "lucide-react"
import { Link } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import type { PageLink } from "@/components/layout/toolbar"
import { EmptyState, LoadError, PageSkeleton } from "@/components/shared/states"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { NotFoundError } from "@/lib/errors"
import { capitalize } from "@/lib/format"

/** The whole page for a single record that is loading, missing or failed. */
export function RecordState({
  query,
  record,
  icon = FileQuestionIcon,
  listLink,
}: {
  query: UseQueryResult<unknown>
  /** Singular and lower case, such as "card request". */
  record: string
  icon?: LucideIcon
  /** The list this record is in. */
  listLink: PageLink
}) {
  const notFound = query.error instanceof NotFoundError
  const title = capitalize(record)

  return (
    <PortalPage
      title={notFound ? `${title} not found` : title}
      parents={[listLink]}
    >
      {notFound ? (
        <Card className="py-0">
          <EmptyState
            icon={icon}
            title={`There is no ${record} at this address`}
            description={`Check the link, or find the ${record} in the list.`}
            action={
              <Link
                to={listLink.to}
                state={listLink.state}
                className={buttonVariants({ variant: "outline" })}
              >
                Back to {listLink.label.toLowerCase()}
              </Link>
            }
          />
        </Card>
      ) : query.isError ? (
        <LoadError
          title={`${title} could not be loaded`}
          onRetry={() => void query.refetch()}
        />
      ) : (
        <PageSkeleton />
      )}
    </PortalPage>
  )
}
