import { createDemoApi } from "@/agent-bot/demo-agent-bot"
import type { AgentBotApi } from "@/agent-bot/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("agent bot")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of a sample assistant.
const unconnectedApi: AgentBotApi = {
  get: refuse,
  update: refuse,
  delete: refuse,
  testReply: refuse,
}

export const agentBotApi: AgentBotApi = isDemo
  ? createDemoApi()
  : unconnectedApi
