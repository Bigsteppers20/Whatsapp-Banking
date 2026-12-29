export type PageParams = {
  /** Starts at 1. */
  page: number
  pageSize: number
}

/** One page of a longer list. */
export type Page<T> = {
  items: T[]
  /** Everything that matches, across every page. */
  total: number
  /** The page returned. A request past the end gets the last page. */
  page: number
}
