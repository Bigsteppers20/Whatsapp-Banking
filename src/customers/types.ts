import type { Status, StatusWord } from "@/components/shared/status-tone"
import type { Page, PageParams } from "@/lib/paging"

export type Customer = {
  id: string
  /** Null until the customer has told the bank their name. */
  name: string | null
  phone: string
  /** Dates are ISO strings throughout. */
  createdAt: string
  updatedAt: string
  verified: boolean
  blacklisted: boolean
  online: boolean
  lastOnlineAt: string | null
}

export type CustomerStatusFilter = "all" | "active" | "blacklisted"

export type CustomerListParams = PageParams & {
  search: string
  status: CustomerStatusFilter
}

export const platforms = ["WhatsApp", "Facebook", "Instagram", "Web"] as const
export type Platform = (typeof platforms)[number]

export type ChatMessage = {
  id: string
  author: "customer" | "assistant"
  text: string
  sentAt: string
  /** Language code, such as "en". */
  language: string
  sentiment: Status<"Positive" | "Neutral" | "Negative">
}

export type Chat = {
  platform: Platform
  startedAt: string
  messages: ChatMessage[]
}

export type Escalation = {
  id: string
  platform: Platform
  executionTimeMs: number
  createdAt: string
  result: Status<"Success" | "Failed">
}

export const appointmentTypes = [
  "Account opening",
  "Loan consultation",
  "Investment advisory",
  "Credit card",
  "General inquiry",
] as const

export const appointmentStatuses = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "Rescheduled",
  "No show",
] as const satisfies StatusWord[]

export type Appointment = {
  id: string
  type: (typeof appointmentTypes)[number]
  status: (typeof appointmentStatuses)[number]
  platform: Platform
  startsAt: string
}

export type CardRequest = {
  id: string
  cardType: string
  employmentStatus: string
  status: Status<"Pending" | "Approved" | "Rejected" | "Delivered">
  requestedAt: string
}

export class CustomerNotFoundError extends Error {}

export interface CustomersApi {
  list(params: CustomerListParams): Promise<Page<Customer>>
  /** Rejects with CustomerNotFoundError when there is no such customer. */
  get(id: string): Promise<Customer>
  setBlacklisted(id: string, blacklisted: boolean): Promise<Customer>
  /** Null when the customer has not chatted yet. */
  getChat(id: string): Promise<Chat | null>
  getEscalations(id: string): Promise<Escalation[]>
  getAppointments(id: string): Promise<Appointment[]>
  getCardRequests(id: string): Promise<CardRequest[]>
}

/** What to call a customer in headings and messages. */
export function getCustomerLabel(customer: Customer) {
  return customer.name ?? customer.phone
}
