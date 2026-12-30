import { getScriptedReply } from "@/agent-bot/demo-replies"
import {
  agentTools,
  type AgentBot,
  type AgentBotApi,
  type AgentToolId,
} from "@/agent-bot/types"
import { wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"

// Sample data from the designs, used only by `pnpm dev`.
const createSample = (): AgentBot => {
  const switchedOff: AgentToolId[] = ["customer-info", "new-account"]

  return {
    id: "00000000-0000-4000-8000-000000000001",
    name: "Sample Bank Assistant",
    avatarUrl: "",
    bankName: "Sample Bank",
    branch: "14 Harbour Road, Accra, Ghana",
    model: "gpt-4o",
    createdAt: "2026-01-05",
    enabledTools: agentTools
      .map(({ id }) => id)
      .filter((id) => !switchedOff.includes(id)),
  }
}

export function createDemoApi(): AgentBotApi {
  let agentBot: AgentBot | null = createSample()

  return {
    async get() {
      await wait()
      return agentBot
    },
    async update(changes) {
      await wait()
      if (!agentBot) throw new NotFoundError()
      agentBot = { ...agentBot, ...changes }
      return agentBot
    },
    async delete() {
      await wait()
      agentBot = null
    },
    async testReply(conversation) {
      await wait()
      if (!agentBot) throw new NotFoundError()
      const { bankName, enabledTools } = agentBot
      return getScriptedReply(conversation, bankName, enabledTools)
    },
  }
}
