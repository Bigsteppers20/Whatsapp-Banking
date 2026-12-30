import type { AgentBot, AgentToolId, TestReply } from "@/agent-bot/types"
import { getSlots, readSlot } from "@/agent-bot/demo-slots"
import { appointmentsApi } from "@/appointments/appointments-api"
import { appointmentTypes } from "@/appointments/types"
import { branchesApi } from "@/branches/branches-api"
import { cardRequestsApi } from "@/card-requests/card-requests-api"
import { cardTypes, employmentStatuses } from "@/card-requests/types"
import type { ChatEntry } from "@/chat/types"
import { complaintsApi } from "@/complaints/complaints-api"
import type { CustomerSummary } from "@/customers/types"
import { formatMoney } from "@/lib/format"
import { productsApi } from "@/products/products-api"
import { settingsApi } from "@/settings/settings-api"

// Scripted answers for the test chat and the mock customer phone, used only on
// sample data. Branches, products and working hours are the ones in the portal.

type Reply = TestReply & {
  /** The bot stops here, and a person has to take over. */
  needsStaff?: boolean
}
type Context = {
  text: string
  conversation: ChatEntry[]
  /** Records are made for this customer. In a test there is none. */
  customer: CustomerSummary | null
}
type Answer = (context: Context) => Reply | Promise<Reply>

const firstPage = { search: "", page: 1, pageSize: 5 }

const menu = [
  "Book an appointment",
  "Check my balance",
  "Find a branch",
  "Working hours",
  "Request a card",
  "Make a complaint",
  "See products",
  "Speak to a person",
]

const askPlace = {
  text: "Are you at the branch now, or yet to visit?",
  options: ["At branch", "Yet to visit"],
}
const askService = {
  text: "Please select the service you would like to book an appointment for:",
  options: [...appointmentTypes],
}
const askTime = {
  text: "Which day and time suit you? For example, Monday at 10:00.",
}
const askCard = {
  text: "Which card would you like?",
  options: [...cardTypes],
}
const askEmployment = {
  text: "What is your employment status?",
  options: [...employmentStatuses],
}
const askIncome = {
  text: "What is your monthly income in US dollars? For example, 2,500.",
}
const askComplaint = {
  text: "I am sorry to hear that. Please describe what went wrong.",
}
const askTransfer = {
  text: "How much would you like to send, and to which account number?",
}
const confirmTransfer = {
  text: "Shall I make this transfer?",
  options: ["Yes, send it", "No, cancel"],
}

/** The option that was chosen, or typed well enough to be only that one. */
function findOption<T extends string>(options: readonly T[], text: string) {
  const words = text.trim().toLowerCase()
  const exact = options.find((option) => option.toLowerCase() === words)
  if (exact || !words) return exact
  const close = options.filter((option) => option.toLowerCase().includes(words))
  return close.length === 1 ? close[0] : undefined
}

/** What the customer wrote after the last time this was asked. */
function getAnswerTo(question: TestReply, conversation: ChatEntry[]) {
  const asked = conversation.findLastIndex(({ text }) =>
    text.endsWith(question.text)
  )
  return conversation[asked + 1]?.text ?? ""
}

/** The question again, after saying what was wrong with the answer. */
const askAgain = (problem: string, question: TestReply): Reply => ({
  ...question,
  text: `${problem} ${question.text}`,
})

const notAnOption = "Please choose one from the list."

async function askForTime(): Promise<Reply> {
  const slots = getSlots(await settingsApi.listHours())
  return { ...askTime, options: slots.map(({ label }) => label) }
}

async function bookAppointment({ text, conversation, customer }: Context) {
  const slot = readSlot(text, await settingsApi.listHours())
  if (slot === null) {
    return askAgain("Please give me a day and a time.", await askForTime())
  }
  if (slot === "closed") {
    return askAgain("We are closed then.", await askForTime())
  }

  const type =
    findOption(appointmentTypes, getAnswerTo(askService, conversation)) ??
    "General inquiry"
  if (!customer) {
    return {
      text: `Thank you. In a real chat, your appointment on ${slot.label} would now show under Appointments.`,
    }
  }
  await appointmentsApi.create({
    customerId: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    startsAt: slot.startsAt,
    type,
    platform: "WhatsApp",
    purpose: "",
    notes: `Customer said: ${getAnswerTo(askPlace, conversation)}`,
  })
  return {
    text: `Your appointment is booked.\n${type}\n${slot.label}`,
  }
}

async function requestCard({ text, conversation, customer }: Context) {
  const income = Number(text.replace(/[\s,]/g, "").match(/\d+(\.\d+)?/)?.[0])
  if (Number.isNaN(income)) {
    return askAgain("Please write the amount in numbers.", askIncome)
  }

  const cardType = findOption(cardTypes, getAnswerTo(askCard, conversation))
  const employmentStatus = findOption(
    employmentStatuses,
    getAnswerTo(askEmployment, conversation)
  )
  if (!cardType || !employmentStatus) return askCard
  const card = cardType.toLowerCase()
  if (!customer) {
    return {
      text: `Thank you. In a real chat, your ${card} request would now show under Card requests.`,
    }
  }
  await cardRequestsApi.create({
    customerId: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    cardType,
    employmentStatus,
    monthlyIncome: income,
    platform: "WhatsApp",
  })
  return {
    text: `Thank you. I have sent your ${card} request to our card team. I will message you here once they decide.`,
  }
}

async function makeComplaint({ text, customer }: Context) {
  if (!customer) {
    return {
      text: "Thank you for telling me. In a real chat, your complaint would now show under Complaints.",
    }
  }
  const { id } = await complaintsApi.create({
    customerId: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    description: text,
    severity: /money|debit|charge|stuck|urgent|stole/i.test(text)
      ? "High"
      : "Medium",
  })
  return {
    text: `Thank you for telling me. Your complaint number is ${id}. A colleague will look into it.`,
    options: ["Check my complaint status"],
  }
}

async function getComplaintStatus({ customer }: Context) {
  if (!customer) {
    return {
      text: "Your last complaint is in progress. A colleague is looking into it.",
    }
  }
  const [complaint] = await complaintsApi.listForCustomer(customer.id)
  if (!complaint) return { text: "You have not made any complaints." }
  const { id, status, resolutionNotes } = complaint
  return {
    text: [`Complaint ${id} is ${status.toLowerCase()}.`, resolutionNotes]
      .filter(Boolean)
      .join("\n"),
  }
}

/** What the next message means after each question. */
const followUps: { question: TestReply; answer: Answer }[] = [
  { question: askPlace, answer: () => askService },
  {
    question: askService,
    answer: ({ text }) =>
      findOption(appointmentTypes, text)
        ? askForTime()
        : askAgain(notAnOption, askService),
  },
  { question: askTime, answer: bookAppointment },
  {
    question: askCard,
    answer: ({ text }) =>
      findOption(cardTypes, text)
        ? askEmployment
        : askAgain(notAnOption, askCard),
  },
  {
    question: askEmployment,
    answer: ({ text }) =>
      findOption(employmentStatuses, text)
        ? askIncome
        : askAgain(notAnOption, askEmployment),
  },
  { question: askIncome, answer: requestCard },
  { question: askComplaint, answer: makeComplaint },
  { question: askTransfer, answer: () => confirmTransfer },
  {
    question: confirmTransfer,
    answer: ({ text, customer }) => {
      if (!/^yes/i.test(text)) {
        return { text: "The transfer is cancelled. No money was sent." }
      }
      return {
        text: customer
          ? "Done. The money is on its way."
          : "Done. In a real chat, the money would now be sent.",
      }
    },
  },
]

/** The first one that matches answers, so the narrow ones come first. */
const topics: { words: RegExp; tool?: AgentToolId; answer: Answer }[] = [
  {
    words: /\b(person|human|agent|someone|lost|stolen|fraud)\b/,
    tool: "escalation",
    answer: ({ customer }) => ({
      text: `I am passing you to a colleague who can help. ${customer ? "They will reply here." : "In a real chat, this would now show under Escalations."}`,
      needsStaff: true,
    }),
  },
  {
    words: /\bcomplaint\b.*\bstatus\b|\bstatus\b.*\bcomplaint\b/,
    tool: "complaint-status",
    answer: getComplaintStatus,
  },
  {
    words: /\b(complain|complaint|problem)\b/,
    tool: "create-complaint",
    answer: () => askComplaint,
  },
  {
    words: /\b(appointment|book|booking)\b/,
    tool: "appointments",
    answer: () => askPlace,
  },
  {
    words: /\bstatement\b/,
    tool: "account-statement",
    answer: ({ customer }) => ({
      text: customer
        ? "I have sent your statement to the email address on your account."
        : "In a real chat, your statement would now be sent to the email address on your account.",
    }),
  },
  {
    words: /\b(transactions?|spent|spending)\b/,
    tool: "recent-transactions",
    answer: () => ({
      text: [
        "Your last three transactions:",
        `Supermarket: ${formatMoney(-42.5)}`,
        `Salary: ${formatMoney(1800)}`,
        `Electricity: ${formatMoney(-65)}`,
      ].join("\n"),
    }),
  },
  {
    words: /\bbalance\b/,
    tool: "account-balance",
    answer: ({ customer }) => ({
      text: `Your savings account ending in ${customer?.phone.slice(-4) ?? "0101"} has ${formatMoney(2400.5)}.`,
    }),
  },
  {
    words: /\b(exchange|currency)\b/,
    tool: "exchange-rate",
    answer: () => ({
      text: "Sample rates: 1 US dollar is 0.92 euros or 0.79 pounds.",
    }),
  },
  {
    words: /\b(transfer|send money|pay)\b/,
    tool: "transfer",
    answer: () => askTransfer,
  },
  {
    words: /\b(hours?|open|opening|close|closing)\b(?!.*\baccount\b)/,
    tool: "working-hours",
    answer: async () => {
      const days = (await settingsApi.listHours()).map(
        ({ day, isOpen, opensAt, closesAt }) =>
          `${day}: ${isOpen ? `${opensAt} to ${closesAt}` : "closed"}`
      )
      return {
        text:
          days.length > 0
            ? ["Our working hours:", ...days].join("\n")
            : "Our working hours are not set yet.",
      }
    },
  },
  {
    words: /\b(branch|branches|location|nearest|where)\b/,
    tool: "branch-locator",
    answer: async () => {
      const { items } = await branchesApi.list({
        ...firstPage,
        status: "active",
      })
      return {
        text:
          items.length > 0
            ? [
                "You can visit us at:",
                ...items.map(
                  ({ name, address, city }) => `${name}: ${address}, ${city}`
                ),
              ].join("\n")
            : "There are no open branches at the moment.",
      }
    },
  },
  {
    words: /\bcards?\b/,
    tool: "card-request",
    answer: () => askCard,
  },
  {
    words: /\b(products?|loans?|savings|credit)\b/,
    tool: "database",
    answer: async () => {
      const { items } = await productsApi.list({
        ...firstPage,
        type: null,
        sort: "Name",
      })
      return {
        text:
          items.length > 0
            ? [
                "Some of our products:",
                ...items.map(
                  ({ name, interestRate }) =>
                    `${name}: ${interestRate}% interest`
                ),
              ].join("\n")
            : "There are no products at the moment.",
      }
    },
  },
  {
    words: /\baccount\b/,
    tool: "new-account",
    answer: ({ customer }) => ({
      text: customer
        ? "You can open an account at any of our branches. Please bring your ID."
        : "In a real chat, I would now ask for your details to open an account.",
      options: customer ? ["Book an appointment", "Find a branch"] : undefined,
    }),
  },
  {
    words: /\b(thanks?|thank you|bye|goodbye)\b/,
    answer: () => ({ text: "You are welcome. Have a good day!" }),
  },
]

/** Answers the last message. Makes records only when there is a customer. */
export async function getScriptedReply(
  conversation: ChatEntry[],
  { bankName, enabledTools }: Pick<AgentBot, "bankName" | "enabledTools">,
  customer: CustomerSummary | null = null
): Promise<Reply> {
  const { text = "", file } = conversation.at(-1) ?? {}
  const context = { text, conversation, customer }
  const words = text.toLowerCase()

  if (
    /^(hi|hello|hey|good (morning|afternoon|evening)|menu|start)\b/.test(words)
  ) {
    const name = customer?.name?.split(" ")[0]
    return {
      text: `Hello${name ? ` ${name}` : ""}! Welcome to ${bankName} WhatsApp Banking. How may I assist you today?`,
      options: menu,
    }
  }
  if (/^(cancel|stop)\W*$/.test(words)) {
    return { text: "All right. What else can I help with?", options: menu }
  }

  const topic = topics.find((candidate) => candidate.words.test(words))
  const previous = conversation.at(-2)?.text ?? ""
  const followUp = followUps.find(({ question }) =>
    previous.endsWith(question.text)
  )
  if (file && !text) {
    const problem = "Thank you, but I cannot read files."
    return followUp
      ? askAgain(problem, followUp.question)
      : { text: `${problem} I can help with:`, options: menu }
  }
  // Asking for a person works in the middle of anything else.
  if (followUp && topic?.tool !== "escalation") return followUp.answer(context)

  if (!topic) {
    return {
      text: "Sorry, I did not understand that. I can help with:",
      options: menu,
    }
  }
  if (topic.tool && !enabledTools.includes(topic.tool)) {
    return {
      text: "Sorry, I cannot help with that here. Please contact your branch.",
    }
  }
  return topic.answer(context)
}
