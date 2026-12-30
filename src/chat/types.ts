import type { Status } from "@/components/shared/status-tone"
import type { ChatMessage, Customer, Platform } from "@/customers/types"

/** Who a chat is with. */
export type Contact = Pick<Customer, "name" | "phone" | "verified"> & {
  platform: Platform
}

export type ChatSummary = Contact & {
  id: string
  lastMessageAt: string
  unreadCount: number
}

export type ChatEntry = Pick<
  ChatMessage,
  "id" | "author" | "text" | "sentAt"
> & {
  /** Choices the assistant offers, listed under the text. */
  options?: string[]
}

export type ChatDetail = ChatSummary & {
  isActive: boolean
  /** Oldest first. */
  messages: ChatEntry[]
  /** Every chat with this person, this one included. Newest first. */
  history: ChatSummary[]
}

export const chatPeriods = [
  "Today",
  "Yesterday",
  "Last 7 days",
  "Last 30 days",
] as const
export type ChatPeriod = (typeof chatPeriods)[number]

export type ChatListParams = {
  search: string
  /** Null for all. */
  platform: Platform | null
  /** When the last message was sent. Null for any time. */
  period: ChatPeriod | null
}

/** A chat that the assistant passed to a person. */
export type EscalatedChat = Contact & {
  id: string
  escalatedAt: string
  unreadCount: number
  priority: Status<"Urgent" | "Regular">
  reason: string
  mood: Status<"Neutral" | "Frustrated">
}

export interface ChatApi {
  /** Active chats, newest first. */
  list(params: ChatListParams): Promise<ChatSummary[]>
  /**
   * Loads a chat and marks it as read. Rejects with NotFoundError when there is
   * no such chat.
   */
  open(id: string): Promise<ChatDetail>
  /** Newest first. */
  listEscalations(search: string): Promise<EscalatedChat[]>
  /** Works like `open`. */
  openEscalation(id: string): Promise<EscalatedChat>
}
