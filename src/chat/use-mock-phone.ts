import { useSyncExternalStore } from "react"
import { useQueryClient } from "@tanstack/react-query"

import { getDemoVersion, subscribeToDemoStore } from "@/chat/demo-chat"
import {
  readMockPhone,
  sendAsCustomer,
  startMockPhoneAgain,
} from "@/chat/mock-customer"
import type { NewMessage } from "@/chat/types"

/** Everything the mock customer can change. */
const changedKeys = [
  ["chats"],
  ["escalations"],
  ["complaints", "list"],
  ["appointments", "list"],
  ["card-requests", "list"],
  ["customers"],
]

/** The mock customer phone. The back office reloads after every message. */
export function useMockPhone() {
  const queryClient = useQueryClient()
  useSyncExternalStore(subscribeToDemoStore, getDemoVersion)

  function refresh() {
    for (const queryKey of changedKeys) {
      void queryClient.invalidateQueries({ queryKey })
    }
  }

  return {
    ...readMockPhone(),
    send: (message: NewMessage) => void sendAsCustomer(message, refresh),
    startAgain: () => startMockPhoneAgain(refresh),
  }
}
