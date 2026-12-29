import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { pageSizes } from "@/hooks/use-list-params"

export function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2 border-t px-4 py-2 text-muted-foreground tabular-nums">
      <div className="flex items-center gap-2">
        <span aria-hidden>Rows per page</span>
        <Select
          value={pageSize}
          onValueChange={(next) => next !== null && onPageSizeChange(next)}
        >
          <SelectTrigger
            size="sm"
            aria-label="Rows per page"
            className="text-foreground"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={false} align="end">
            {pageSizes.map((size) => (
              <SelectItem key={size} value={size}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <p role="status">
        {total === 0 ? "0 of 0" : `${first}–${last} of ${total}`}
      </p>
      <div className="flex gap-1">
        {/* Focusable when disabled, so reaching the last page keeps your place. */}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous page"
          className="text-foreground data-disabled:opacity-50"
          focusableWhenDisabled
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <ChevronLeftIcon aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next page"
          className="text-foreground data-disabled:opacity-50"
          focusableWhenDisabled
          disabled={last >= total}
          onClick={() => onPageChange(page + 1)}
        >
          <ChevronRightIcon aria-hidden />
        </Button>
      </div>
    </div>
  )
}
