import {
  keepPreviousData,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"

import { chatApi } from "@/chat/chat-api"
import type { ChatListParams } from "@/chat/types"

const CHATS = ["chats", "list"]
const ESCALATIONS = ["escalations", "list"]

/** Opening marks as read, so the count in the list goes too. */
function clearUnread(queryClient: QueryClient, listKey: string[], id: string) {
  queryClient.setQueriesData<{ id: string; unreadCount: number }[]>(
    { queryKey: listKey },
    (items) =>
      items?.map((item) =>
        item.id === id ? { ...item, unreadCount: 0 } : item
      )
  )
}

export function useChatList(params: ChatListParams) {
  return useQuery({
    queryKey: [...CHATS, params],
    queryFn: () => chatApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useOpenChat(id: string) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ["chats", "open", id],
    queryFn: async () => {
      const chat = await chatApi.open(id)
      clearUnread(queryClient, CHATS, id)
      return chat
    },
  })
}

export function useEscalationList(search: string) {
  return useQuery({
    queryKey: [...ESCALATIONS, search],
    queryFn: () => chatApi.listEscalations(search),
    placeholderData: keepPreviousData,
  })
}

export function useOpenEscalation(id: string) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: ["escalations", "open", id],
    queryFn: async () => {
      const escalation = await chatApi.openEscalation(id)
      clearUnread(queryClient, ESCALATIONS, id)
      return escalation
    },
  })
}
