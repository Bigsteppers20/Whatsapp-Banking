import { agentBotApi } from "@/agent-bot/agent-bot-api"
import { getScriptedReply } from "@/agent-bot/demo-replies"
import {
  addMessage,
  getDemoStore,
  mockCustomer,
  notifyDemoStore,
  type DemoChat,
} from "@/chat/demo-chat"
import type { ChatEntry, NewMessage } from "@/chat/types"
import { customersApi } from "@/customers/customers-api"
import { wait } from "@/lib/demo"

// The customer's side of the sample chats: what the mock phone shows and does.
// Never used where real services are connected.

export type MockPhone = {
  /** Null until the first message. */
  chatId: string | null
  messages: ChatEntry[]
  /** How many of the customer's messages staff have not seen. */
  unreadCount: number
  isTyping: boolean
  answeredBy: "bot" | "staff" | "nobody"
}

let typingIn: DemoChat | null = null

const findChat = () =>
  getDemoStore().chats.find(
    (chat) => chat.isActive && chat.phone === mockCustomer.phone
  )

export function readMockPhone(): MockPhone {
  const chat = findChat()
  if (!chat) {
    return {
      chatId: null,
      messages: [],
      unreadCount: 0,
      isTyping: false,
      answeredBy: "bot",
    }
  }
  return {
    chatId: chat.id,
    messages: chat.messages,
    unreadCount: chat.unreadCount,
    isTyping: chat === typingIn,
    answeredBy:
      chat.handledBy === "staff"
        ? "staff"
        : chat.isAwaitingStaff
          ? "nobody"
          : "bot",
  }
}

function startChat() {
  const { chats } = getDemoStore()
  const chat: DemoChat = {
    id: String(chats.length + 1),
    name: mockCustomer.name,
    phone: mockCustomer.phone,
    platform: "WhatsApp",
    verified: true,
    lastMessageAt: "",
    unreadCount: 0,
    handledBy: "assistant",
    isActive: true,
    isAwaitingStaff: false,
    messages: [],
  }
  chats.push(chat)
  return chat
}

function escalate(chat: DemoChat, text: string) {
  const { escalations } = getDemoStore()
  const isUrgent = /lost|stolen|fraud/i.test(text)
  chat.isAwaitingStaff = true
  escalations.unshift({
    id: String(escalations.length + 1),
    chatId: chat.id,
    name: chat.name,
    phone: chat.phone,
    platform: chat.platform,
    verified: chat.verified,
    escalatedAt: chat.lastMessageAt,
    unreadCount: 1,
    priority: isUrgent ? "Urgent" : "Regular",
    reason: `Customer asked for help from a person. They wrote: "${text}"`,
    mood: isUrgent ? "Frustrated" : "Neutral",
  })
}

async function replyAsBot(chat: DemoChat, text: string) {
  const [agentBot, { blacklisted }] = await Promise.all([
    agentBotApi.get(),
    customersApi.get(mockCustomer.id),
    wait(),
  ])
  // Staff may have taken over, or the phone may have started again.
  if (!chat.isActive) return
  if (chat.handledBy === "staff" || !agentBot) {
    chat.unreadCount++
    chat.isAwaitingStaff = chat.handledBy !== "staff"
    return
  }
  const reply = blacklisted
    ? {
        text: "You cannot use WhatsApp Banking at the moment. Please contact your branch.",
      }
    : await getScriptedReply(chat.messages, agentBot, mockCustomer)
  addMessage(chat, "assistant", { ...reply, file: null }, reply.options)
  if (reply.needsStaff) escalate(chat, text)
}

/** `onChange` runs after everything that the back office should show. */
export async function sendAsCustomer(
  message: NewMessage,
  onChange: () => void
) {
  const chat = findChat() ?? startChat()
  const isBotsTurn = chat.handledBy === "assistant" && !chat.isAwaitingStaff

  function handleChange() {
    notifyDemoStore()
    onChange()
  }

  addMessage(chat, "customer", message)
  if (isBotsTurn) typingIn = chat
  else chat.unreadCount++
  handleChange()

  if (!isBotsTurn) return
  try {
    await replyAsBot(chat, message.text)
  } finally {
    if (typingIn === chat) typingIn = null
    handleChange()
  }
}

/** Ends the chat, which stays in the history. The next message starts another. */
export function startMockPhoneAgain(onChange: () => void) {
  const chat = findChat()
  if (!chat) return
  chat.isActive = false
  notifyDemoStore()
  onChange()
}
