import type { ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { cn } from "cn"
import { CloudAlertIcon, type LucideIcon } from "lucide-react"

import { IconTile } from "@/components/shared/icon-tile"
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
  /** Faint rows behind the icon: there is nothing here yet, but there will be. */
  isAwaiting?: boolean
}

function FaintRow({ className }: { className: string }) {
  return (
    <span
      className={cn(
        "absolute flex h-10 items-center gap-2.5 rounded-lg border bg-card px-2.5",
        className
      )}
    >
      <span className="size-5 rounded-md bg-muted" />
      <span className="h-2 w-20 rounded-full bg-muted" />
    </span>
  )
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  isAwaiting = false,
}: EmptyStateProps) {
  return (
    <Empty className="py-12">
      <EmptyHeader>
        <EmptyMedia>
          {isAwaiting ? (
            <span aria-hidden className="relative block h-24 w-56">
              <FaintRow className="inset-x-6 top-0 opacity-60" />
              <FaintRow className="inset-x-6 bottom-0 opacity-60" />
              <span className="absolute inset-x-0 top-1/2 flex h-14 -translate-y-1/2 items-center gap-3 rounded-xl border bg-card px-3 shadow-xs">
                <IconTile icon={Icon} />
                <span className="flex flex-col gap-2">
                  <span className="h-2 w-28 rounded-full bg-muted" />
                  <span className="h-2 w-16 rounded-full bg-muted" />
                </span>
              </span>
            </span>
          ) : (
            <IconTile icon={Icon} className="size-10" />
          )}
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
          className="flex h-14 items-center gap-8 border-b px-6 last:border-0"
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
