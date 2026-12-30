import type { ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { CloudAlertIcon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"

export type EmptyStateProps = {
  icon: LucideIcon
  title: string
  description?: ReactNode
  /** The way out, such as a "Clear filters" button. */
  action?: ReactNode
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <Empty className="py-12">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <Icon aria-hidden />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}

type LoadErrorProps = {
  /** Names what failed, such as "Customers could not be loaded". */
  title: string
  onRetry: () => void
}

/** For use inside a card. `LoadError` brings its own. */
export function LoadErrorMessage({ title, onRetry }: LoadErrorProps) {
  return (
    <div role="alert">
      <EmptyState
        icon={CloudAlertIcon}
        title={title}
        description="Check your connection and try again."
        action={
          <Button variant="outline" onClick={onRetry}>
            Try again
          </Button>
        }
      />
    </div>
  )
}

export function LoadError(props: LoadErrorProps) {
  return (
    <Card className="py-0">
      <LoadErrorMessage {...props} />
    </Card>
  )
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Card role="status" aria-label="Loading" className="gap-0 py-0">
      {Array.from({ length: rows + 1 }, (_, row) => (
        <div
          key={row}
          className="flex h-12 items-center gap-8 border-b px-4 last:border-0"
        >
          <Skeleton className="h-4 w-1/4" />
          <Skeleton className="h-4 w-1/5" />
          <Skeleton className="h-4 w-1/6" />
          <Skeleton className="ml-auto h-4 w-16" />
        </div>
      ))}
    </Card>
  )
}

export function PageSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="grid gap-4 lg:grid-cols-2"
    >
      {[5, 2].map((rows) => (
        <Card key={rows}>
          <CardContent className="flex flex-col gap-6">
            <Skeleton className="h-5 w-40" />
            {Array.from({ length: rows }, (_, row) => (
              <Skeleton key={row} className="h-4 w-full" />
            ))}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

/** Shows the right state for a query, and the content once there is some. */
export function Loadable<T>({
  query,
  skeleton,
  errorTitle,
  children,
}: {
  query: UseQueryResult<T>
  skeleton: ReactNode
  errorTitle: string
  children: (data: T) => ReactNode
}) {
  if (query.data !== undefined) return children(query.data)
  if (query.isError) {
    return <LoadError title={errorTitle} onRetry={() => void query.refetch()} />
  }
  return skeleton
}
