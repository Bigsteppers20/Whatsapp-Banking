import { useEffect, useRef, type ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { cn } from "cn"
import {
  ArrowLeftIcon,
  FileQuestionIcon,
  MessageCircleIcon,
} from "lucide-react"
import { Link, type LinkProps } from "react-router"

import { EmptyState, LoadError } from "@/components/shared/states"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { NotFoundError } from "@/lib/errors"
import { capitalize } from "@/lib/format"

/** Fills the window below the page title and tabs. */
export const panelHeight = "h-[calc(100svh-17rem)] min-h-120"

function BackLink({ label, ...props }: LinkProps & { label: string }) {
  const ref = useRef<HTMLAnchorElement>(null)

  // The list this replaces had the focus. Does nothing while hidden.
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])

  return (
    <Link
      ref={ref}
      className={buttonVariants({
        variant: "ghost",
        className: "-ml-2 self-start @3xl:hidden",
      })}
      {...props}
    >
      <ArrowLeftIcon aria-hidden />
      {label}
    </Link>
  )
}

/**
 * A list with the chosen item next to it. Without room for both, it shows one
 * at a time and a link back to the list.
 */
export function SplitView({
  list,
  listLabel,
  listLink,
  placeholder,
  children,
}: {
  list: ReactNode
  /** Names the link back, such as "All chats". */
  listLabel: string
  listLink: Pick<LinkProps, "to" | "state">
  /** Shown beside the list until something is chosen. */
  placeholder: ReactNode
  /** The chosen item, if there is one. */
  children: ReactNode
}) {
  return (
    <div className="@container">
      <div className="grid gap-4 @3xl:grid-cols-[20rem_minmax(0,1fr)]">
        <div className={children ? "hidden @3xl:block" : undefined}>{list}</div>
        {children ? (
          <div className="flex min-w-0 flex-col gap-2">
            <BackLink label={listLabel} {...listLink} />
            {children}
          </div>
        ) : (
          placeholder
        )}
      </div>
    </div>
  )
}

/** The panel on the right before anything is chosen. */
export function NothingOpen({
  title,
  description,
}: {
  title: string
  description: string
}) {
  return (
    <Card
      className={cn(
        "hidden items-center justify-center py-0 @3xl:flex",
        panelHeight
      )}
    >
      <EmptyState
        isAwaiting
        icon={MessageCircleIcon}
        title={title}
        description={description}
      />
    </Card>
  )
}

/** The panel on the right while its item is loading, missing or failed. */
export function OpenItem<T>({
  query,
  record,
  children,
}: {
  query: UseQueryResult<T>
  /** Singular and lower case, such as "chat". */
  record: string
  children: (item: T) => ReactNode
}) {
  if (query.data !== undefined) return children(query.data)
  if (query.error instanceof NotFoundError) {
    return (
      <Card className="py-0">
        <EmptyState
          icon={FileQuestionIcon}
          title={`There is no ${record} at this address`}
          description={`Check the link, or choose the ${record} from the list.`}
        />
      </Card>
    )
  }
  if (query.isError) {
    return (
      <LoadError
        title={`${capitalize(record)} could not be loaded`}
        onRetry={() => void query.refetch()}
      />
    )
  }
  return (
    <Card role="status" aria-label="Loading" className={panelHeight}>
      <CardContent className="flex flex-col gap-6">
        <Skeleton className="h-9 w-1/2" />
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="ml-auto h-10 w-2/3" />
        <Skeleton className="h-10 w-1/2" />
      </CardContent>
    </Card>
  )
}
