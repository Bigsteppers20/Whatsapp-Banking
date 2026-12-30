import type { ChatEntry } from "@/chat/types"

/**
 * What the assistant can be allowed to do. `name` and `summary` describe it on
 * the assistant's page, `settingName` and `description` where it is switched
 * on and off.
 */
export const agentTools = [
  {
    id: "database",
    name: "Database",
    summary: "Query banking database",
    settingName: "Banking database access",
    description:
      "Allows the agent to query banking product and branch information",
  },
  {
    id: "calculator",
    name: "Calculator",
    summary: "Perform calculations",
    settingName: "Calculator",
    description: "Enables calculator functionality",
  },
  {
    id: "escalation",
    name: "Escalation",
    summary: "Escalate to human support",
    settingName: "Escalations",
    description: "Allows the agent to escalate a chat to a human agent",
  },
  {
    id: "transfer",
    name: "Make transfer",
    summary: "Make bank transfers",
    settingName: "Make transfer",
    description: "Allows making transfers between accounts",
  },
  {
    id: "search",
    name: "Search engine",
    summary: "Search for information",
    settingName: "Search engine",
    description: "Enables search engine capabilities for real-time answers",
  },
  {
    id: "working-hours",
    name: "Working hours",
    summary: "Access working hours information",
    settingName: "Working hours",
    description: "Allows the agent to retrieve working hours information",
  },
  {
    id: "branch-locator",
    name: "Branch locator",
    summary: "Find nearest branches",
    settingName: "Branch locator",
    description: "Allows finding closest branch locations",
  },
  {
    id: "create-complaint",
    name: "Create complaint",
    summary: "Create customer complaints",
    settingName: "Create complaint",
    description: "Allows creating customer complaints",
  },
  {
    id: "card-request",
    name: "Card request tool",
    summary: "Request new cards",
    settingName: "Card request",
    description: "Allows requesting new bank cards",
  },
  {
    id: "exchange-rate",
    name: "Get exchange rate",
    summary: "View exchange rates",
    settingName: "Exchange rate",
    description: "Allows retrieving current exchange rates",
  },
  {
    id: "company-information",
    name: "Company information",
    summary: "View company details and FAQs",
    settingName: "Company information",
    description: "Provides access to company information",
  },
  {
    id: "account-balance",
    name: "Get account balance",
    summary: "Check account balances",
    settingName: "Retrieve account balances",
    description: "Allows retrieving account balances from the banking API",
  },
  {
    id: "complaint-status",
    name: "Retrieve complaint status",
    summary: "Check complaint status",
    settingName: "Retrieve complaint status",
    description: "Allows retrieving complaint status",
  },
  {
    id: "appointments",
    name: "Appointment management tool",
    summary: "Manage appointments",
    settingName: "Appointment management",
    description: "Allows managing appointments",
  },
  {
    id: "recent-transactions",
    name: "Get most recent transactions",
    summary: "View recent transactions",
    settingName: "Recent transactions",
    description: "Allows retrieving recent customer transactions",
  },
  {
    id: "account-statement",
    name: "Send statement to customer email",
    summary: "Send account statements",
    settingName: "Send account statement",
    description: "Allows sending account statements to customer email",
  },
  {
    id: "customer-info",
    name: "Get customer info",
    summary: "View customer details",
    settingName: "Get customer info",
    description: "Allows retrieving customer details from the banking API",
  },
  {
    id: "new-account",
    name: "Create new bank account",
    summary: "Open bank accounts",
    settingName: "Create new bank account",
    description: "Allows creating new bank accounts",
  },
] as const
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
