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
  /** Who answers the customer. The assistant is silent while it is staff. */
  handledBy: "assistant" | "staff"
}

/** Files that can be sent, and the most WhatsApp takes for an image. */
export const chatFileTypes = [".jpg", ".jpeg", ".png", ".pdf", ".doc", ".docx"]
export const MAX_CHAT_FILE_BYTES = 5_000_000
/** The longest text WhatsApp takes. */
export const MAX_MESSAGE_LENGTH = 4096

export type ChatFile = {
  name: string
  /** In bytes. */
  size: number
  isImage: boolean
  url: string
}

export type ChatEntry = Pick<ChatMessage, "id" | "sentAt"> & {
  author: ChatMessage["author"] | "staff"
  /** Can be empty when there is a file. */
  text: string
  file?: ChatFile
  /** Choices the assistant offers, listed under the text. */
  options?: string[]
}

/** Has text, a file or both. */
export type NewMessage = { text: string; file: File | null }

export type ChatDetail = ChatSummary & {
  /** Staff can only reply while it is active. */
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
  /** The chat it came from. */
  chatId: string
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
  /** Takes a chat over from the assistant, or hands it back. */
  setHandler(
    id: string,
    handledBy: ChatDetail["handledBy"]
  ): Promise<ChatDetail>
  /** Sends a reply to the customer. Rejects unless staff handle the chat. */
  sendMessage(id: string, message: NewMessage): Promise<ChatDetail>
  /** Newest first. */
  listEscalations(search: string): Promise<EscalatedChat[]>
  /** Works like `open`. */
  openEscalation(id: string): Promise<EscalatedChat>
}
