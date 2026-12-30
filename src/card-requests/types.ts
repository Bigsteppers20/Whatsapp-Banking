import type { StatusWord } from "@/components/shared/status-tone"
import type { Platform } from "@/customers/types"
import type { Page, PageParams } from "@/lib/paging"

export const cardTypes = [
  "Debit card",
  "Credit card",
  "Prepaid card",
  "Virtual card",
] as const
export type CardType = (typeof cardTypes)[number]

export const employmentStatuses = [
  "Employed",
  "Self-employed",
  "Unemployed",
  "Student",
  "Retired",
] as const
export type EmploymentStatus = (typeof employmentStatuses)[number]

export const cardRequestStatuses = [
  "Pending",
  "Approved",
  "Rejected",
  "Delivered",
] as const satisfies StatusWord[]
export type CardRequestStatus = (typeof cardRequestStatuses)[number]

export type CardRequest = {
  id: string
  /** Null when the person asking is not a customer. */
  customerId: string | null
  customerName: string | null
  phone: string
  cardType: CardType
  monthlyIncome: number
  employmentStatus: EmploymentStatus
  platform: Platform
  status: CardRequestStatus
  /** Empty unless it was rejected with a reason. */
  rejectionReason: string
  requestedAt: string
}

export type CardRequestListParams = PageParams & {
  search: string
  cardType: CardType | null
  status: CardRequestStatus | null
}

/** What can be entered and edited. The status only changes by a decision. */
export type CardRequestInput = Omit<
  CardRequest,
  "id" | "status" | "rejectionReason" | "requestedAt"
>

/** Approving or rejecting also sends the customer a message. */
export type CardDecision =
  { status: "Approved" } | { status: "Rejected"; reason: string }

export interface CardRequestsApi {
  /** Newest first. */
  list(params: CardRequestListParams): Promise<Page<CardRequest>>
  /** Newest first. */
  listForCustomer(customerId: string): Promise<CardRequest[]>
  /** Rejects with NotFoundError when there is no such request. */
  get(id: string): Promise<CardRequest>
  create(input: CardRequestInput): Promise<CardRequest>
  update(id: string, input: CardRequestInput): Promise<CardRequest>
  decide(id: string, decision: CardDecision): Promise<CardRequest>
}
