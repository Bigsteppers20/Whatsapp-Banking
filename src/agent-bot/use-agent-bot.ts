import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { agentBotApi } from "@/agent-bot/agent-bot-api"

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
