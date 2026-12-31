import type { ChatEntry } from "@/chat/types"

/** From general answers to private details to real changes. */
export const toolGroups = [
  "Answer questions",
  "Look up customer details",
  "Act for customers",
] as const
type ToolGroup = (typeof toolGroups)[number]

/** What the assistant can be allowed to do, in the order it is listed. */
export const agentTools = [
  {
    id: "database",
    group: "Answer questions",
    name: "Database",
    summary: "Query banking database",
  },
  {
    id: "search",
    group: "Answer questions",
    name: "Search engine",
    summary: "Search for information",
  },
  {
    id: "company-information",
    group: "Answer questions",
    name: "Company information",
    summary: "View company details and FAQs",
  },
  {
    id: "working-hours",
    group: "Answer questions",
    name: "Working hours",
    summary: "Access working hours information",
  },
  {
    id: "branch-locator",
    group: "Answer questions",
    name: "Branch locator",
    summary: "Find nearest branches",
  },
  {
    id: "exchange-rate",
    group: "Answer questions",
    name: "Get exchange rate",
    summary: "View exchange rates",
  },
  {
    id: "calculator",
    group: "Answer questions",
    name: "Calculator",
    summary: "Perform calculations",
  },
  {
    id: "customer-info",
    group: "Look up customer details",
    name: "Get customer info",
    summary: "View customer details",
  },
  {
    id: "account-balance",
    group: "Look up customer details",
    name: "Get account balance",
    summary: "Check account balances",
  },
  {
    id: "recent-transactions",
    group: "Look up customer details",
    name: "Get most recent transactions",
    summary: "View recent transactions",
  },
  {
    id: "complaint-status",
    group: "Look up customer details",
    name: "Retrieve complaint status",
    summary: "Check complaint status",
  },
  {
    id: "transfer",
    group: "Act for customers",
    name: "Make transfer",
    summary: "Make bank transfers",
  },
  {
    id: "account-statement",
    group: "Act for customers",
    name: "Send statement to customer email",
    summary: "Send account statements",
  },
  {
    id: "appointments",
    group: "Act for customers",
    name: "Appointment management tool",
    summary: "Manage appointments",
  },
  {
    id: "card-request",
    group: "Act for customers",
    name: "Card request tool",
    summary: "Request new cards",
  },
  {
    id: "create-complaint",
    group: "Act for customers",
    name: "Create complaint",
    summary: "Create customer complaints",
  },
  {
    id: "new-account",
    group: "Act for customers",
    name: "Create new bank account",
    summary: "Open bank accounts",
  },
  {
    id: "escalation",
    group: "Act for customers",
    name: "Escalation",
    summary: "Escalate to human support",
  },
] as const satisfies {
  id: string
  group: ToolGroup
  name: string
  summary: string
}[]
export type AgentToolId = (typeof agentTools)[number]["id"]

export type AgentBot = {
  id: string
  name: string
  /** Empty when it has no picture. */
  avatarUrl: string
  bankName: string
  branch: string
  /** The language model it runs on. Set outside this portal. */
  model: string
  createdAt: string
  enabledTools: AgentToolId[]
}

export type AgentBotChanges = Pick<
  AgentBot,
  "name" | "avatarUrl" | "bankName" | "branch" | "enabledTools"
>

export type TestReply = Pick<ChatEntry, "text" | "options">

export interface AgentBotApi {
  /** Null once it has been deleted. */
  get(): Promise<AgentBot | null>
  update(changes: AgentBotChanges): Promise<AgentBot>
  /** The assistant stops replying on every channel. */
  delete(): Promise<void>
  /**
   * Answers the last message of a test chat. `conversation` is all of it, oldest
   * first. A test must not change records or reach a customer.
   */
  testReply(conversation: ChatEntry[]): Promise<TestReply>
}
