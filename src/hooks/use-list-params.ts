import { useCallback, useEffect, useState } from "react"
import { useLocation, useSearchParams } from "react-router"

export const pageSizes = [10, 25, 50]
const DEFAULT_PAGE_SIZE = 25
const SEARCH_DELAY_MS = 250

/** Where a page opened from a list goes back to, with its search and filters. */
export function getListLink(
  path: string,
  state: ReturnType<typeof useListParams>["linkState"] | null | undefined
) {
  return {
    to: path + (state?.list?.query ?? ""),
    state: { search: state?.list?.search },
  }
}

/**
 * Search, filters and paging for a list page. Refreshing or coming back keeps
 * them. The search text is kept in the history entry and not in the address,
 * because it can hold a customer's name or phone number.
 */
export function useListParams() {
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const search: string = typeof state?.search === "string" ? state.search : ""
  const [searchText, setSearchText] = useState(search)

  // Anything but a page change goes back to the first page.
  const update = useCallback(
    (changes: Record<string, string | null>, nextSearch = search) => {
      const next = new URLSearchParams(params)
      next.delete("page")
      for (const [name, value] of Object.entries(changes)) {
        if (value === null) next.delete(name)
        else next.set(name, value)
      }
      setParams(next, { replace: true, state: { search: nextSearch } })
    },
    [params, search, setParams]
  )

  useEffect(() => {
    const next = searchText.trim()
    if (next === search) return
    const timer = setTimeout(() => update({}, next), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [searchText, search, update])

  const page = Number(params.get("page"))
  const pageSize = Number(params.get("size"))

  return {
    /** The chosen option of a filter, or null for all. */
    getFilter: <T extends string>(name: string, options: readonly T[]) =>
      options.find((option) => option === params.get(name)) ?? null,
    /** Link state for a page opened from this list. See `getListLink`. */
    linkState: { list: { query: params.size ? `?${params}` : "", search } },
    /** What is in the search box. */
    searchText,
    setSearchText,
    /** What to search for. Follows the box after a short pause. */
    search,
    page: Number.isInteger(page) && page > 0 ? page : 1,
    pageSize: pageSizes.includes(pageSize) ? pageSize : DEFAULT_PAGE_SIZE,
    setPage: (next: number) => update({ page: String(next) }),
    setPageSize: (next: number) => update({ size: String(next) }),
    /** Null removes the filter. */
    setFilter: (name: string, value: string | null) =>
      update({ [name]: value }),
    clearAll: (...filters: string[]) => {
      setSearchText("")
      update(Object.fromEntries(filters.map((name) => [name, null])), "")
    },
  }
}
