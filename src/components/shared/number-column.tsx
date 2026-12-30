import type { Column } from "@/components/shared/data-table"

/** Counts the rows, carrying on from page to page. */
export function numberColumn<T>(page: number, pageSize: number): Column<T> {
  return {
    header: "No.",
    cell: (_row, index) => (
      <span className="text-muted-foreground tabular-nums">
        {(page - 1) * pageSize + index + 1}
      </span>
    ),
  }
}
