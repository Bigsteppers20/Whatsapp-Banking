import type { Page, PageParams } from "@/lib/paging"

// Helpers for the stand-in services that only `pnpm dev` uses.

export function wait() {
  return new Promise((resolve) => setTimeout(resolve, 400))
}

export function paginate<T>(rows: T[], params: PageParams): Page<T> {
  const lastPage = Math.max(1, Math.ceil(rows.length / params.pageSize))
  const page = Math.min(params.page, lastPage)
  const start = (page - 1) * params.pageSize
  return {
    items: rows.slice(start, start + params.pageSize),
    total: rows.length,
    page,
  }
}

const digitsOf = (text: string) => text.replace(/\D/g, "")

/** Finds the search in any of the texts, or in the phone however it is spaced. */
export function matchesSearch(
  search: string,
  phone: string,
  texts: (string | null)[]
) {
  const wanted = search.trim().toLowerCase()
  if (!wanted) return true
  if (texts.some((text) => text?.toLowerCase().includes(wanted))) return true
  const digits = digitsOf(wanted)
  const isPhone = /^[+\d\s()-]+$/.test(wanted)
  return isPhone && digits !== "" && digitsOf(phone).includes(digits)
}
