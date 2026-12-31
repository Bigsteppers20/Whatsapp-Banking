import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { agentBotApi } from "@/agent-bot/agent-bot-api"
import type { AgentBot, AgentToolId } from "@/agent-bot/types"

const AGENT_BOT = ["agent-bot"]

export function useAgentBot() {
  return useQuery({ queryKey: AGENT_BOT, queryFn: agentBotApi.get })
}

export function useUpdateAgentBot() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: agentBotApi.update,
    onSuccess: (updated) => {
      queryClient.setQueryData(AGENT_BOT, updated)
      toast.success("Changes saved", {
        description: "Your agent bot has been updated.",
      })
    },
    onError: () => {
      toast.error("Agent bot could not be updated", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

type ToolSwitch = { id: AgentToolId; name: string; isOn: boolean }

/**
 * Switches one tool on or off. It shows at once and goes back if it cannot be
 * saved. Saves run one after another, so quick changes do not undo each other.
 */
export function useSwitchTool() {
  const queryClient = useQueryClient()

  function show({ id, isOn }: ToolSwitch) {
    queryClient.setQueryData<AgentBot | null>(AGENT_BOT, (agentBot) => {
      if (!agentBot) return agentBot
      const others = agentBot.enabledTools.filter((tool) => tool !== id)
      return { ...agentBot, enabledTools: isOn ? [...others, id] : others }
    })
  }

  return useMutation({
    scope: { id: "agent-tools" },
    onMutate: async (change: ToolSwitch) => {
      show(change)
      await queryClient.cancelQueries({ queryKey: AGENT_BOT })
    },
    mutationFn: async () => {
      const agentBot = queryClient.getQueryData<AgentBot | null>(AGENT_BOT)
      if (!agentBot) throw new Error("There is no agent bot")
      const { name, avatarUrl, bankName, branch, enabledTools } = agentBot
      await agentBotApi.update({
        name,
        avatarUrl,
        bankName,
        branch,
        enabledTools,
      })
    },
    onSuccess: (_data, { name, isOn }) => {
      toast.success(`${name} is ${isOn ? "on" : "off"}`, { id: "agent-tools" })
    },
    onError: (_error, change) => {
      show({ ...change, isOn: !change.isOn })
      toast.error(`${change.name} could not be changed`, {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}

/** A failed reply is shown in the test chat, not in a toast. */
export function useTestReply() {
  return useMutation({ mutationFn: agentBotApi.testReply })
}

export function useDeleteAgentBot() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: agentBotApi.delete,
    onSuccess: () => {
      queryClient.setQueryData(AGENT_BOT, null)
      toast.success("Agent bot deleted", {
        description: "It has stopped replying to customers.",
      })
    },
    onError: () => {
      toast.error("Agent bot could not be deleted", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
