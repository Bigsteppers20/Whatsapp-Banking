import type { UseQueryResult } from "@tanstack/react-query"
import { SearchXIcon } from "lucide-react"

import { DataTable, type Column } from "@/components/shared/data-table"
import {
  EmptyState,
  Loadable,
  TableSkeleton,
  type EmptyStateProps,
} from "@/components/shared/states"
import { TablePagination } from "@/components/shared/table-pagination"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import type { useListParams } from "@/hooks/use-list-params"
import type { Page } from "@/lib/paging"

/** A list page's table with paging and its loading, error and empty states. */
export function PagedTable<T extends { id: string }>({
  label,
  query,
  list,
  filters,
  columns,
  onOpenRow,
  empty,
}: {
  /** Plural, such as "Complaints". Also used in the messages. */
  label: string
  query: UseQueryResult<Page<T>>
  list: ReturnType<typeof useListParams>
  /** The filters in use by name. Null means all. */
  filters: Record<string, string | null>
  columns: Column<T>[]
  onOpenRow?: (row: T) => void
  /** Shown when there is nothing to list at all. */
  empty: EmptyStateProps
}) {
  const isFiltered =
    list.search !== "" || Object.values(filters).some((value) => value !== null)

  return (
    <Loadable
      query={query}
      skeleton={<TableSkeleton rows={10} />}
      errorTitle={`${label} could not be loaded`}
    >
      {({ items, total, page }) => (
        <Card className="gap-0 py-0">
          {total > 0 ? (
            <DataTable
              label={label}
              columns={columns}
              rows={items}
              busy={query.isPlaceholderData}
              onOpenRow={onOpenRow}
            />
          ) : isFiltered ? (
            <EmptyState
              icon={SearchXIcon}
              title={`No ${label.toLowerCase()} match your search`}
              description="Try a different word, or clear the filters."
              action={
                <Button
                  variant="outline"
                  onClick={() => list.clearAll(...Object.keys(filters))}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState isAwaiting {...empty} />
          )}
          {(total > 0 || isFiltered) && (
            <TablePagination
              page={page}
              pageSize={list.pageSize}
              total={total}
              onPageChange={list.setPage}
              onPageSizeChange={list.setPageSize}
            />
          )}
        </Card>
      )}
    </Loadable>
  )
}
