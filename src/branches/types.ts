import type { Page, PageParams } from "@/lib/paging"
import type { DayHours } from "@/lib/working-hours"

export type Branch = {
  id: string
  name: string
  services: string[]
  address: string
  city: string
  latitude: number
  longitude: number
  email: string
  phone: string
  isActive: boolean
  hours: DayHours[]
}

export const branchStatuses = ["active", "inactive"] as const
export type BranchStatus = (typeof branchStatuses)[number]

export type BranchListParams = PageParams & {
  search: string
  status: BranchStatus | null
}

export type NewBranch = Omit<Branch, "id">

/** Everything on the edit form. Working hours are not on it. */
export type BranchChanges = Omit<NewBranch, "hours">

export interface BranchesApi {
  list(params: BranchListParams): Promise<Page<Branch>>
  /** Rejects with NotFoundError when there is no such branch. */
  get(id: string): Promise<Branch>
  create(branch: NewBranch): Promise<Branch>
  update(id: string, changes: BranchChanges): Promise<Branch>
  delete(id: string): Promise<void>
  /** Hands over a CSV or Excel file. Its branches are added once it is read. */
  importFile(file: File): Promise<void>
}

/** "5.55000, -0.20000" */
export function formatCoordinates({
  latitude,
  longitude,
}: Pick<Branch, "latitude" | "longitude">) {
  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
}
