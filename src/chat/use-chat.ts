import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { chatApi } from "@/chat/chat-api"
import type { ChatDetail, ChatListParams, NewMessage } from "@/chat/types"

const CHATS = ["chats", "list"]
const openChatKey = (id: string) => ["chats", "open", id]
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
    queryKey: openChatKey(id),
    queryFn: async () => {
      const chat = await chatApi.open(id)
      clearUnread(queryClient, CHATS, id)
      return chat
    },
  })
}

function useChatMutation<T>(
  id: string,
  mutationFn: (variables: T) => Promise<ChatDetail>,
  errorTitle: string,
  errorDescription: string
) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn,
    onSuccess: (chat) => {
      queryClient.setQueryData(openChatKey(id), chat)
      void queryClient.invalidateQueries({ queryKey: CHATS })
    },
    onError: () => {
      toast.error(errorTitle, { description: errorDescription })
    },
  })
}

export function useSetHandler(id: string) {
  return useChatMutation(
    id,
    (handledBy: ChatDetail["handledBy"]) => chatApi.setHandler(id, handledBy),
    "Chat could not be handed over",
    "Nothing has changed. Try again."
  )
}

export function useSendMessage(id: string) {
  return useChatMutation(
    id,
    (message: NewMessage) => chatApi.sendMessage(id, message),
    "Message could not be sent",
    "What you wrote is still here. Try again."
  )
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
