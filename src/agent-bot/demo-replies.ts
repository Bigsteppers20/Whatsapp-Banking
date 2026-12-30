import type { AgentToolId, TestReply } from "@/agent-bot/types"
import { appointmentTypes } from "@/appointments/types"
import { branchesApi } from "@/branches/branches-api"
import { cardTypes } from "@/card-requests/types"
import type { ChatEntry } from "@/chat/types"
import { formatMoney } from "@/lib/format"
import { productsApi } from "@/products/products-api"
import { settingsApi } from "@/settings/settings-api"

// Scripted answers for the test chat, used only on sample data. Branches,
// products and working hours are the ones in the portal.

type Answer = (text: string) => TestReply | Promise<TestReply>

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

const handover: TestReply = {
  text: "I am passing you to a colleague who can help. In a real chat, this would now show under Escalations.",
}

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

/** What the next message means after each question. */
const followUps: { question: TestReply; answer: Answer }[] = [
  { question: askPlace, answer: () => askService },
  { question: askService, answer: () => askTime },
  {
    question: askTime,
    answer: (text) => ({
      text: `Thank you. I have noted "${text}". In a real chat, your appointment would now show under Appointments.`,
    }),
  },
  {
    question: askCard,
    answer: (text) => ({
      text: `Thank you. In a real chat, your request for "${text}" would now show under Card requests.`,
    }),
  },
  {
    question: askComplaint,
    answer: () => ({
      text: "Thank you for telling me. In a real chat, your complaint would now show under Complaints.",
    }),
  },
  { question: askTransfer, answer: () => confirmTransfer },
  {
    question: confirmTransfer,
    answer: (text) => ({
      text: /^yes/i.test(text)
        ? "Done. In a real chat, the money would now be sent."
        : "The transfer is cancelled. No money was sent.",
    }),
  },
]

/** The first one that matches answers, so the narrow ones come first. */
const topics: { words: RegExp; tool?: AgentToolId; answer: Answer }[] = [
  {
    words: /\b(person|human|agent|someone|lost|stolen|fraud)\b/,
    tool: "escalation",
    answer: () => handover,
  },
  {
    words: /\bcomplaint\b.*\bstatus\b|\bstatus\b.*\bcomplaint\b/,
    tool: "complaint-status",
    answer: () => ({
      text: "Your last complaint is in progress. A colleague is looking into it.",
    }),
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
    answer: () => ({
      text: "In a real chat, your statement would now be sent to the email address on your account.",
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
    answer: () => ({
      text: `Your savings account ending in 0101 has ${formatMoney(2400.5)}.`,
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
    answer: () => ({
      text: "In a real chat, I would now ask for your details to open an account.",
    }),
  },
  {
    words: /\b(thanks?|thank you|bye|goodbye)\b/,
    answer: () => ({ text: "You are welcome. Have a good day!" }),
  },
]

export async function getScriptedReply(
  conversation: ChatEntry[],
  bankName: string,
  enabledTools: AgentToolId[]
): Promise<TestReply> {
  const text = conversation.at(-1)?.text ?? ""
  const words = text.toLowerCase()

  if (
    /^(hi|hello|hey|good (morning|afternoon|evening)|menu|start)\b/.test(words)
  ) {
    return {
      text: `Hello! Welcome to ${bankName} WhatsApp Banking. How may I assist you today?`,
      options: menu,
    }
  }

  const topic = topics.find((candidate) => candidate.words.test(words))
  const question = conversation.at(-2)?.text
  const followUp = followUps.find((item) => item.question.text === question)
  // Asking for a person works in the middle of anything else.
  if (followUp && topic?.tool !== "escalation") return followUp.answer(text)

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
  return topic.answer(text)
}
