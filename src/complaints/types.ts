import type { StatusWord } from "@/components/shared/status-tone"
import type { Page, PageParams } from "@/lib/paging"

export const severities = [
  "High",
  "Medium",
  "Low",
] as const satisfies StatusWord[]
export type Severity = (typeof severities)[number]

export const complaintStatuses = [
  "Open",
  "In progress",
  "Resolved",
] as const satisfies StatusWord[]
export type ComplaintStatus = (typeof complaintStatuses)[number]

export type Complaint = {
  /** The number staff and customers quote, such as "1001". */
  id: string
  /** Null when the person who complained is not a customer. */
  customerId: string | null
  customerName: string | null
  phone: string
  description: string
  severity: Severity
  status: ComplaintStatus
  createdAt: string
  resolutionNotes: string
  /** Set by the service when the status becomes Resolved. */
  resolvedAt: string | null
}

export type ComplaintListParams = PageParams & {
  search: string
  severity: Severity | null
  status: ComplaintStatus | null
}

export type NewComplaint = Pick<
  Complaint,
  "customerId" | "customerName" | "phone" | "severity" | "description"
>

export type ComplaintChanges = Pick<
  Complaint,
  "createdAt" | "description" | "severity" | "status" | "resolutionNotes"
>

export class ComplaintNotFoundError extends Error {}

export interface ComplaintsApi {
  /** Newest first. */
  list(params: ComplaintListParams): Promise<Page<Complaint>>
  listForCustomer(customerId: string): Promise<Complaint[]>
  /** Rejects with ComplaintNotFoundError when there is no such complaint. */
  get(id: string): Promise<Complaint>
  create(complaint: NewComplaint): Promise<Complaint>
  update(id: string, changes: ComplaintChanges): Promise<Complaint>
  delete(id: string): Promise<void>
}
