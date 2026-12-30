import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { cardRequestsApi } from "@/card-requests/card-requests-api"
import type {
  CardDecision,
  CardRequest,
  CardRequestInput,
  CardRequestListParams,
} from "@/card-requests/types"
import { getCustomerLabel } from "@/customers/types"
import { customerHistoryKey } from "@/customers/use-customers"

const LIST = ["card-requests", "list"]
const detailKey = (id: string) => ["card-requests", "detail", id]

/** Who asked for the card, for headings and messages. */
export function getRequesterLabel({ customerName, phone }: CardRequest) {
  return getCustomerLabel({ name: customerName, phone })
}

/** Reloads everywhere a changed request can be seen. */
function refreshLists(queryClient: QueryClient, customerId: string | null) {
  void queryClient.invalidateQueries({ queryKey: LIST })
  if (customerId) {
    void queryClient.invalidateQueries({
      queryKey: customerHistoryKey(customerId, "card requests"),
    })
  }
}

export function useCardRequestList(params: CardRequestListParams) {
  return useQuery({
    queryKey: [...LIST, params],
    queryFn: () => cardRequestsApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useCardRequest(id: string) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => cardRequestsApi.get(id),
  })
}

export function useCreateCardRequest() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: cardRequestsApi.create,
    onSuccess: (created) => {
      refreshLists(queryClient, created.customerId)
      toast.success("Card request created", {
        description: `The ${created.cardType.toLowerCase()} request for ${getRequesterLabel(created)} is pending.`,
      })
    },
    onError: () => {
      toast.error("Card request could not be created", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useUpdateCardRequest(request: CardRequest) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CardRequestInput) =>
      cardRequestsApi.update(request.id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(updated.id), updated)
      // It may have moved from one customer to another.
      refreshLists(queryClient, request.customerId)
      refreshLists(queryClient, updated.customerId)
      toast.success("Changes saved", {
        description: `The card request for ${getRequesterLabel(updated)} has been updated.`,
      })
    },
    onError: () => {
      toast.error("Card request could not be updated", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useDecideCardRequest(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (decision: CardDecision) =>
      cardRequestsApi.decide(id, decision),
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(id), updated)
      refreshLists(queryClient, updated.customerId)
      // The customer gets a message about it.
      void queryClient.invalidateQueries({ queryKey: ["chats"] })
      toast.success(`Request ${updated.status.toLowerCase()}`, {
        description: `${getRequesterLabel(updated)} has been notified.`,
      })
    },
    onError: (_error, { status }) => {
      toast.error(`Request could not be ${status.toLowerCase()}`, {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
