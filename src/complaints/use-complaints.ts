import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { complaintsApi } from "@/complaints/complaints-api"
import type {
  Complaint,
  ComplaintChanges,
  ComplaintListParams,
} from "@/complaints/types"
import { customerHistoryKey } from "@/customers/use-customers"

const LIST = ["complaints", "list"]
const detailKey = (id: string) => ["complaints", "detail", id]

/** Reloads everywhere a changed complaint can be seen. */
function refreshLists(queryClient: QueryClient, customerId: string | null) {
  void queryClient.invalidateQueries({ queryKey: LIST })
  if (customerId) {
    void queryClient.invalidateQueries({
      queryKey: customerHistoryKey(customerId, "complaints"),
    })
  }
}

export function useComplaintList(params: ComplaintListParams) {
  return useQuery({
    queryKey: [...LIST, params],
    queryFn: () => complaintsApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useComplaint(id: string) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => complaintsApi.get(id),
  })
}

export function useCreateComplaint() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: complaintsApi.create,
    onSuccess: ({ id, customerId }) => {
      refreshLists(queryClient, customerId)
      toast.success("Complaint created", {
        description: `Complaint ${id} has been created.`,
      })
    },
    onError: () => {
      toast.error("Complaint could not be created", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useUpdateComplaint(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (changes: ComplaintChanges) =>
      complaintsApi.update(id, changes),
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(id), updated)
      refreshLists(queryClient, updated.customerId)
      toast.success("Status updated", {
        description: `Complaint ${id} has been updated.`,
      })
    },
    onError: () => {
      toast.error("Complaint could not be updated", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useDeleteComplaint({ id, customerId }: Complaint) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => complaintsApi.delete(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: detailKey(id) })
      refreshLists(queryClient, customerId)
      toast.success("Complaint deleted", {
        description: `Complaint ${id} has been removed.`,
      })
    },
    onError: () => {
      toast.error("Complaint could not be deleted", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
