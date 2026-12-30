import type { Status } from "@/components/shared/status-tone"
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
  author: "customer" | "assistant" | "staff"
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

export interface CustomersApi {
  list(params: CustomerListParams): Promise<Page<Customer>>
  /** Rejects with NotFoundError when there is no such customer. */
  get(id: string): Promise<Customer>
  setBlacklisted(id: string, blacklisted: boolean): Promise<Customer>
  /** Null when the customer has not chatted yet. */
  getChat(id: string): Promise<Chat | null>
  getEscalations(id: string): Promise<Escalation[]>
}

/** The parts of a customer that other records keep a copy of. */
export type CustomerSummary = Pick<Customer, "id" | "name" | "phone">

/** What to call a customer in headings and messages. */
export function getCustomerLabel({
  name,
  phone,
}: Pick<CustomerSummary, "name" | "phone">) {
  return name ?? phone
}
