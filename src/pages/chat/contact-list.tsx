import type { ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"
import { cn } from "cn"
import { MessageCircleIcon, SearchXIcon } from "lucide-react"
import { Link, type LinkProps } from "react-router"

import type { ChatSummary, Contact } from "@/chat/types"
import { PersonAvatar } from "@/components/shared/person-avatar"
import { EmptyState, LoadErrorMessage } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone, type StatusWord } from "@/components/shared/status-tone"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getCustomerLabel } from "@/customers/types"
import { formatRecent } from "@/lib/format"

type Item = Contact & {
  id: string
  unreadCount: number
  handledBy?: ChatSummary["handledBy"]
}

export function ContactLink({
  item,
  time,
  status,
  isOpen,
  ...props
}: {
  item: Item
  /** When the last thing happened. */
  time: string
  status?: StatusWord
  isOpen: boolean
} & Pick<LinkProps, "to" | "state" | "replace" | "onClick">) {
  const { platform, unreadCount } = item
  const name = getCustomerLabel(item)

  return (
    <Link
      aria-current={isOpen ? "true" : undefined}
      className={cn(
        "flex items-center gap-3 px-4 py-3 text-sm outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        isOpen &&
          "bg-accent hover:bg-accent **:data-[slot=avatar-fallback]:bg-card"
      )}
      {...props}
    >
      <PersonAvatar name={name} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate font-medium">{name}</span>
          <span className="flex shrink-0 items-center gap-1.5">
            <time dateTime={time} className="text-xs text-muted-foreground">
              {formatRecent(time)}
            </time>
            {unreadCount > 0 && (
              <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-xs leading-5 font-medium text-primary-foreground tabular-nums">
                {unreadCount}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs text-muted-foreground">
            {platform}
            {item.handledBy === "staff" && ", staff replying"}
          </span>
          {status && (
            <StatusBadge tone={statusTone[status]}>{status}</StatusBadge>
          )}
        </div>
      </div>
    </Link>
  )
}

function ListSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      {Array.from({ length: 6 }, (_, row) => (
        <div key={row} className="flex items-center gap-3 border-b px-4 py-3">
          <Skeleton className="size-9 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** The panel on the left: search and filters above a list of people. */
export function ContactList<T extends Item>({
  label,
  filters,
  query,
  records,
  empty,
  isFiltered,
  noResults,
  children,
}: {
  label: string
  filters: ReactNode
  query: UseQueryResult<T[]>
  /** Plural and lower case, such as "chats". */
  records: string
  empty: { title: string; description: string }
  isFiltered: boolean
  /** What to try when nothing matches the search or filters. */
  noResults: string
  children: (item: T) => ReactNode
}) {
  const items = query.data

  return (
    <Card
      role="region"
      aria-label={label}
      className="gap-0 py-0 @3xl:h-[calc(100svh-17rem)] @3xl:min-h-120"
    >
      <div className="flex flex-col gap-2 border-b p-4">{filters}</div>
      <div className="relative min-h-0 flex-1 overflow-y-auto">
        {items ? (
          items.length > 0 ? (
            <ul className="divide-y border-b">
              {items.map((item) => (
                <li key={item.id}>{children(item)}</li>
              ))}
            </ul>
          ) : isFiltered ? (
            <EmptyState
              icon={SearchXIcon}
              title={`No ${records} found`}
              description={noResults}
            />
          ) : (
            <EmptyState isAwaiting icon={MessageCircleIcon} {...empty} />
          )
        ) : query.isError ? (
          <LoadErrorMessage
            title={`${label} could not be loaded`}
            onRetry={() => void query.refetch()}
          />
        ) : (
          <ListSkeleton />
        )}
      </div>
    </Card>
  )
}
