import {
  CustomerNotFoundError,
  type Appointment,
  type CardRequest,
  type Chat,
  type Customer,
  type CustomersApi,
  type Escalation,
} from "@/customers/types"
import { matchesSearch, paginate, wait } from "@/lib/demo"

// Sample data from the designs, used only by `pnpm dev`. Ama Serwaa has a full
// history; everyone else shows what an empty profile looks like.

const people: [name: string | null, phone: string, created: string][] = [
  ["Ama Serwaa", "+233 20 000 0101", "2026-12-10"],
  ["Kwame Boadu", "+233 20 000 0102", "2026-12-05"],
  ["Efua Danso", "+233 20 000 0103", "2026-12-05"],
  ["Yaw Frimpong", "+233 20 000 0104", "2026-12-05"],
  ["Abena Ofori", "+233 20 000 0105", "2026-12-04"],
  ["Chidi Okafor", "+234 800 000 0106", "2026-12-04"],
  ["Ngozi Bello", "+234 800 000 0107", "2026-12-04"],
  ["Wanjiru Kamau", "+254 700 000 108", "2026-12-04"],
  ["Tunde Adeyemi", "+234 800 000 0109", "2026-11-27"],
  ["Akosua Badu", "+233 20 000 0110", "2026-11-26"],
  [null, "+233 20 000 0111", "2026-11-26"],
  ["Hana Tesfaye", "+251 90 000 0112", "2026-11-26"],
]
const blacklistedNames = ["Yaw Frimpong", "Wanjiru Kamau"]
const FULL_HISTORY_ID = "1"

function message(
  time: string,
  author: Chat["messages"][number]["author"],
  text: string,
  sentiment: Chat["messages"][number]["sentiment"] = "Neutral"
) {
  const sentAt = `2026-12-10T${time}`
  return { id: `${time}-${author}`, author, text, sentAt, sentiment }
}

// Built on call: a top-level call would keep this text in production builds.
const createChat = (): Chat => ({
  platform: "WhatsApp",
  startedAt: "2026-12-10T15:36",
  messages: [
    message("15:36", "customer", "Hello"),
    message(
      "15:36",
      "assistant",
      "Hello! Thank you for contacting Sample Bank. How may I assist you today?"
    ),
    message("15:37", "customer", "I want to check my balance"),
    message(
      "15:37",
      "assistant",
      "Please confirm that you want your balance sent to this chat."
    ),
    message("15:38", "customer", "Yes, thank you!", "Positive"),
    message(
      "15:38",
      "assistant",
      "Your current balance is 1,250 USD. Is there anything else I can help you with?"
    ),
    message(
      "15:39",
      "customer",
      "No, but the app was slow this morning",
      "Negative"
    ),
    message(
      "15:39",
      "assistant",
      "I am sorry about that. I have shared your feedback with the team."
    ),
  ].map((entry) => ({ ...entry, language: "en" })),
})

const escalations: Escalation[] = [
  {
    id: "3",
    platform: "WhatsApp",
    executionTimeMs: 641,
    createdAt: "2026-12-10T08:49",
    result: "Success",
  },
  {
    id: "2",
    platform: "WhatsApp",
    executionTimeMs: 1287,
    createdAt: "2026-12-10T08:47",
    result: "Success",
  },
  {
    id: "1",
    platform: "Web",
    executionTimeMs: 2904,
    createdAt: "2026-12-02T14:12",
    result: "Failed",
  },
]

const appointments: Appointment[] = [
  {
    id: "2",
    type: "Investment advisory",
    status: "Scheduled",
    platform: "WhatsApp",
    startsAt: "2027-01-04T11:00",
  },
  {
    id: "1",
    type: "Account opening",
    status: "Completed",
    platform: "Web",
    startsAt: "2026-11-12T10:00",
  },
]

const cardRequests: CardRequest[] = [
  {
    id: "1",
    cardType: "Debit card",
    employmentStatus: "Employed",
    status: "Delivered",
    requestedAt: "2026-01-05",
  },
  {
    id: "2",
    cardType: "Credit card",
    employmentStatus: "Employed",
    status: "Pending",
    requestedAt: "2026-12-20",
  },
]

export function createDemoApi(): CustomersApi {
  const customers = people.map(([name, phone, createdAt], index): Customer => {
    const blacklisted = blacklistedNames.includes(name ?? "")
    return {
      id: String(index + 1),
      name,
      phone,
      createdAt,
      updatedAt: "2026-12-10",
      verified: name !== null,
      blacklisted,
      online: !blacklisted,
      lastOnlineAt: "2026-12-18T16:20",
    }
  })

  async function find(id: string) {
    await wait()
    const customer = customers.find((item) => item.id === id)
    if (!customer) throw new CustomerNotFoundError()
    return customer
  }

  async function history<T>(id: string, records: T, none: T) {
    const customer = await find(id)
    return customer.id === FULL_HISTORY_ID ? records : none
  }

  return {
    async list({ search, status, ...params }) {
      await wait()
      const found = customers.filter(
        ({ name, phone, blacklisted }) =>
          matchesSearch(search, phone, [name]) &&
          (status === "all" || blacklisted === (status === "blacklisted"))
      )
      return structuredClone(paginate(found, params))
    },
    async get(id) {
      return { ...(await find(id)) }
    },
    async setBlacklisted(id, blacklisted) {
      const customer = await find(id)
      customer.blacklisted = blacklisted
      customer.updatedAt = new Date().toISOString()
      return { ...customer }
    },
    getChat: (id) => history<Chat | null>(id, createChat(), null),
    getEscalations: (id) => history(id, escalations, []),
    getAppointments: (id) => history(id, appointments, []),
    getCardRequests: (id) => history(id, cardRequests, []),
  }
}
