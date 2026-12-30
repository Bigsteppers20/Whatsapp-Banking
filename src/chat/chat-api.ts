import { createDemoApi } from "@/chat/demo-chat"
import type { ChatApi } from "@/chat/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("chat")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample chats.
const unconnectedApi: ChatApi = {
  list: refuse,
  open: refuse,
  setHandler: refuse,
  sendMessage: refuse,
  listEscalations: refuse,
  openEscalation: refuse,
}

export const chatApi: ChatApi = isDemo ? createDemoApi() : unconnectedApi
