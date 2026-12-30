import type { MouseEvent, ReactNode } from "react"
import { cn } from "cn"
import { ArrowDownIcon } from "lucide-react"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

export type Column<T> = {
  header: string
  cell: (row: T, index: number) => ReactNode
  align?: "right"
  /** Shows that the service returns the rows in this order, newest first. */
  isSortedDescending?: boolean
  /** Names the row for screen readers. Set it on one column. */
  isRowName?: boolean
}

/** Ignores clicks that belong to a control, a dialog or a text selection. */
function isRowClick(event: MouseEvent<HTMLTableRowElement>) {
  const target = event.target as Element
  return (
    event.currentTarget.contains(target) &&
    !target.closest("a, button, input") &&
    !window.getSelection()?.toString()
  )
}

/** Put it inside `<Card className="gap-0 py-0">`. */
export function DataTable<T extends { id: string }>({
  label,
  columns,
  rows,
  busy = false,
  onOpenRow,
}: {
  label: string
  columns: Column<T>[]
  rows: T[]
  /** Dims the rows while newer ones load. */
  busy?: boolean
  /**
   * Opens a row when it is clicked anywhere. Put a real link to the same place
   * in the row too, so it also works from the keyboard and in a new tab.
   */
  onOpenRow?: (row: T) => void
}) {
  const edges = "first:pl-6 last:pr-6"
  // The gap keeps numbers apart from the left-aligned column after them.
  const rightAligned = "pr-8 text-right"

  return (
    <Table
      aria-label={label}
      aria-busy={busy}
      className={cn("transition-opacity", busy && "opacity-60")}
    >
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map(({ header, align, isSortedDescending }) => (
            <TableHead
              key={header}
              aria-sort={isSortedDescending ? "descending" : undefined}
              className={cn(
                "text-xs text-muted-foreground",
                edges,
                align === "right" && rightAligned
              )}
            >
              {header}
              {isSortedDescending && (
                <ArrowDownIcon aria-hidden className="ml-1 inline size-3.5" />
              )}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow
            key={row.id}
            className={cn("h-14", onOpenRow && "cursor-pointer")}
            onClick={
              onOpenRow && ((event) => isRowClick(event) && onOpenRow(row))
            }
          >
            {columns.map(({ header, cell, align, isRowName }) => {
              const className = cn(edges, align === "right" && rightAligned)
              return isRowName ? (
                <TableHead key={header} scope="row" className={className}>
                  {cell(row, index)}
                </TableHead>
              ) : (
                <TableCell key={header} className={className}>
                  {cell(row, index)}
                </TableCell>
              )
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
