import {
  addMinutes,
  differenceInCalendarDays,
  format,
  parseISO,
  startOfDay,
  subDays,
} from "date-fns"

import type {
  ChatApi,
  ChatDetail,
  ChatEntry,
  ChatPeriod,
  ChatSummary,
  EscalatedChat,
  NewMessage,
} from "@/chat/types"
import type { Chat, Escalation, Platform } from "@/customers/types"
import { matchesSearch, wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"

// Sample data from the designs, used only by `pnpm dev`. Dates count back from
// today, so that the time filter has something to find.

export type DemoChat = ChatSummary & {
  isActive: boolean
  /** The bot passed it to a person, or there is no bot. Nobody answers yet. */
  isAwaitingStaff: boolean
  messages: ChatEntry[]
}

const services = [
  "General enquiries",
  "Account reactivation",
  "Balance enquiry",
  "International transfer",
  "Check balance",
  "Card service",
  "Business account opening",
  "Personal account opening",
  "Cash deposit",
  "Account statement",
  "Cash withdrawal",
  "Cheque confirmation",
  "Cheque deposit",
  "Cheque request",
  "Cheque withdrawal",
]

const LATEST_MINUTE = 12 * 60 + 5

/**
 * Before the time of the latest sample, the times of today are squeezed into
 * the part of the day that has passed. Otherwise a new reply would sort below
 * samples that have not happened yet.
 */
function at(daysAgo: number, time: string) {
  const now = new Date()
  const passed = now.getHours() * 60 + now.getMinutes()
  const [hours, minutes] = time.split(":").map(Number)
  const share = daysAgo === 0 ? Math.min(1, passed / LATEST_MINUTE) : 1
  const minute = Math.floor((hours * 60 + minutes) * share)
  const day = startOfDay(subDays(now, daysAgo))
  return format(addMinutes(day, minute), "yyyy-MM-dd'T'HH:mm")
}

function createMessages(
  daysAgo: number,
  entries: [
    time: string,
    author: ChatEntry["author"],
    text: string,
    options?: string[],
  ][]
) {
  return entries.map(([time, author, text, options], index): ChatEntry => ({
    id: String(index),
    author,
    text,
    options,
    sentAt: at(daysAgo, time),
  }))
}

const greet = (name: string) =>
  `Hello ${name.split(" ")[0]}! Welcome to Sample Bank WhatsApp Banking. How may I assist you today?`

const createBooking = () =>
  createMessages(0, [
    ["12:01", "customer", "Hi"],
    ["12:01", "assistant", greet("Ama")],
    ["12:02", "customer", "I want to book an appointment"],
    ["12:02", "assistant", "Are you at the branch now, or yet to visit?"],
    ["12:03", "customer", "At branch"],
    [
      "12:03",
      "assistant",
      "Please select the service you would like to book an appointment for:",
      services,
    ],
    ["12:04", "customer", "Cash deposit"],
    [
      "12:05",
      "assistant",
      "For a cash deposit, I'll need a few details:",
      [
        "Depositor type (e.g., self, third-party)",
        "Account number where the deposit will be made",
        "Amount to be deposited",
      ],
    ],
  ])

const handover =
  "I am passing you to a colleague who can help. They will reply here."

/** The chats that were passed to a person, by their place in the list. */
const createEscalatedMessages = (): Record<number, ChatEntry[]> => ({
  1: createMessages(0, [
    ["08:46", "customer", "Hi"],
    ["08:46", "assistant", greet("Kwame")],
    ["08:48", "customer", "I lost my card. I want it cancelled for good."],
    ["08:49", "assistant", `I am sorry to hear that. ${handover}`],
    ["11:47", "customer", "Hello, is anyone there?"],
    ["11:48", "customer", "I still need my card cancelled."],
  ]),
  2: createMessages(0, [
    ["08:45", "customer", "Hi"],
    ["08:45", "assistant", greet("Efua")],
    [
      "08:46",
      "customer",
      "Can a person explain which documents I need to open a business account?",
    ],
    ["08:47", "assistant", handover],
    ["10:32", "customer", "Thank you, I will wait."],
  ]),
  6: createMessages(4, [
    [
      "11:08",
      "customer",
      "I see a transfer I did not make. Who can I talk to?",
    ],
    ["11:09", "assistant", `I am sorry to hear that. ${handover}`],
    ["11:10", "customer", "Please hurry."],
  ]),
})

function createChats() {
  const people: [
    name: string,
    phone: string,
    platform: Platform,
    verified: boolean,
    daysAgo: number,
    time: string,
    unreadCount: number,
  ][] = [
    ["Ama Serwaa", "+233 20 000 0101", "WhatsApp", true, 0, "12:05", 0],
    ["Kwame Boadu", "+233 20 000 0102", "WhatsApp", true, 0, "11:48", 2],
    ["Efua Danso", "+233 20 000 0103", "Facebook", true, 0, "10:32", 0],
    ["Chidi Okafor", "+234 800 000 0106", "Instagram", false, 0, "09:15", 1],
    ["Wanjiru Kamau", "+254 700 000 108", "Web", false, 1, "16:20", 0],
    ["Yaw Frimpong", "+233 20 000 0104", "WhatsApp", true, 1, "14:02", 0],
    ["Ngozi Bello", "+234 800 000 0107", "Web", true, 4, "11:10", 0],
    ["Abena Ofori", "+233 20 000 0105", "Facebook", false, 5, "15:45", 0],
    ["Tunde Adeyemi", "+234 800 000 0109", "WhatsApp", true, 20, "13:30", 0],
    ["Ama Serwaa", "+233 20 000 0101", "WhatsApp", true, 45, "15:39", 0],
  ]

  const escalated = createEscalatedMessages()

  return people.map(
    ([name, phone, platform, verified, daysAgo, time, unreadCount], index) => {
      const chat: DemoChat = {
        id: String(index + 1),
        name,
        phone,
        platform,
        verified,
        lastMessageAt: at(daysAgo, time),
        unreadCount,
        handledBy: "assistant",
        // The last one is over. It only shows in the history of the first.
        isActive: daysAgo < 30,
        isAwaitingStaff: index in escalated,
        messages:
          index === 0
            ? createBooking()
            : (escalated[index] ??
              createMessages(daysAgo, [
                [time, "customer", "Hi"],
                [time, "assistant", greet(name)],
              ])),
      }
      return chat
    }
  )
}

const createEscalations = (): EscalatedChat[] => [
  {
    id: "1",
    chatId: "2",
    name: "Kwame Boadu",
    phone: "+233 20 000 0102",
    platform: "WhatsApp",
    verified: true,
    escalatedAt: at(0, "08:49"),
    unreadCount: 1,
    priority: "Urgent",
    reason:
      "Customer lost their card and wants it permanently cancelled. Needs assistance with the process and potentially a replacement.",
    mood: "Frustrated",
  },
  {
    id: "2",
    chatId: "3",
    name: "Efua Danso",
    phone: "+233 20 000 0103",
    platform: "Facebook",
    verified: true,
    escalatedAt: at(0, "08:47"),
    unreadCount: 0,
    priority: "Regular",
    reason:
      "Customer would like a human agent to explain the documents needed to open a business account.",
    mood: "Neutral",
  },
  {
    id: "3",
    chatId: "7",
    name: "Ngozi Bello",
    phone: "+234 800 000 0107",
    platform: "Web",
    verified: true,
    escalatedAt: at(4, "11:09"),
    unreadCount: 0,
    priority: "Urgent",
    reason:
      "Customer sees a transfer they did not make and wants to speak to someone.",
    mood: "Frustrated",
  },
]

function isWithin(period: ChatPeriod, iso: string) {
  const daysAgo = differenceInCalendarDays(new Date(), parseISO(iso))
  switch (period) {
    case "Today":
      return daysAgo === 0
    case "Yesterday":
      return daysAgo === 1
    case "Last 7 days":
      return daysAgo < 7
    case "Last 30 days":
      return daysAgo < 30
  }
}

const summarize = ({
  id,
  name,
  phone,
  platform,
  verified,
  lastMessageAt,
  unreadCount,
  handledBy,
}: DemoChat): ChatSummary => ({
  id,
  name,
  phone,
  platform,
  verified,
  lastMessageAt,
  unreadCount,
  handledBy,
})

const newestFirst = (a: DemoChat, b: DemoChat) =>
  b.lastMessageAt.localeCompare(a.lastMessageAt)

type DemoStore = { chats: DemoChat[]; escalations: EscalatedChat[] }
let store: DemoStore | undefined

/** Shared by the back office and the mock customer phone. */
export function getDemoStore() {
  store ??= { chats: createChats(), escalations: createEscalations() }
  return store
}

const listeners = new Set<() => void>()
let version = 0

/** Goes up with every change, for `useSyncExternalStore`. */
export const getDemoVersion = () => version

export function subscribeToDemoStore(listener: () => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

export function notifyDemoStore() {
  version++
  listeners.forEach((listener) => listener())
}

export function addMessage(
  chat: DemoChat,
  author: ChatEntry["author"],
  { text, file }: NewMessage,
  options?: string[]
) {
  const entry: ChatEntry = {
    id: crypto.randomUUID(),
    author,
    text,
    options,
    sentAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
  }
  if (file) {
    entry.file = {
      name: file.name,
      size: file.size,
      isImage: file.type.startsWith("image/"),
      url: URL.createObjectURL(file),
    }
  }
  chat.messages = [...chat.messages, entry]
  chat.lastMessageAt = entry.sentAt
}

/** Who holds the mock phone: a sample customer who has not chatted before. */
export const mockCustomer = {
  id: "10",
  name: "Akosua Badu",
  phone: "+233 20 000 0110",
}

/** The latest chat of the mock customer, for their profile. */
export function getMockChatRecord(): Chat | null {
  const chat = getDemoStore().chats.findLast(
    ({ phone }) => phone === mockCustomer.phone
  )
  if (!chat) return null
  return {
    platform: chat.platform,
    startedAt: chat.messages[0].sentAt,
    messages: chat.messages.map(({ id, author, text, file, sentAt }) => ({
      id,
      author,
      text: [file?.name, text].filter(Boolean).join("\n"),
      sentAt,
      language: "en",
      sentiment: "Neutral",
    })),
  }
}

/** The times the mock customer was passed to a person, for their profile. */
export const getMockEscalations = (): Escalation[] =>
  getDemoStore()
    .escalations.filter(({ phone }) => phone === mockCustomer.phone)
    .map(({ id, platform, escalatedAt }) => ({
      id,
      platform,
      executionTimeMs: 400,
      createdAt: escalatedAt,
      result: "Success",
    }))

/** What the bank says by itself, such as that a card request was approved. */
export function sendNotice(phone: string, text: string) {
  const chat = getDemoStore().chats.find(
    (item) => item.isActive && item.phone === phone
  )
  if (!chat) return
  addMessage(chat, "assistant", { text, file: null })
  notifyDemoStore()
}

export function createDemoApi(): ChatApi {
  const { chats, escalations } = getDemoStore()

  async function open<T extends { id: string; unreadCount: number }>(
    items: T[],
    id: string
  ) {
    await wait()
    const item = items.find((candidate) => candidate.id === id)
    if (!item) throw new NotFoundError()
    if (item.unreadCount > 0) {
      item.unreadCount = 0
      notifyDemoStore()
    }
    return { ...item }
  }

  function findChat(id: string) {
    const chat = chats.find((candidate) => candidate.id === id)
    if (!chat) throw new NotFoundError()
    return chat
  }

  const getDetail = (chat: DemoChat): ChatDetail => ({
    ...chat,
    history: chats
      .filter(({ phone }) => phone === chat.phone)
      .toSorted(newestFirst)
      .map(summarize),
  })

  return {
    async list({ search, platform, period }) {
      await wait()
      return chats
        .filter(
          (chat) =>
            chat.isActive &&
            matchesSearch(search, chat.phone, [chat.name]) &&
            (!platform || chat.platform === platform) &&
            (!period || isWithin(period, chat.lastMessageAt))
        )
        .toSorted(newestFirst)
        .map(summarize)
    },
    open: async (id) => getDetail(await open(chats, id)),
    async setHandler(id, handledBy) {
      await wait()
      const chat = findChat(id)
      chat.handledBy = handledBy
      chat.isAwaitingStaff = false
      notifyDemoStore()
      return getDetail(chat)
    },
    async sendMessage(id, message) {
      await wait()
      const chat = findChat(id)
      if (chat.handledBy !== "staff") throw new Error("The assistant replies")
      addMessage(chat, "staff", message)
      notifyDemoStore()
      return getDetail(chat)
    },
    async listEscalations(search) {
      await wait()
      return escalations
        .filter(({ name, phone }) => matchesSearch(search, phone, [name]))
        .map((escalation) => ({ ...escalation }))
    },
    openEscalation: (id) => open(escalations, id),
  }
}
