import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { customersApi } from "@/customers/customers-api"
import {
  getCustomerLabel,
  type Customer,
  type CustomerListParams,
} from "@/customers/types"
import type { Page } from "@/lib/paging"

const LIST = ["customers", "list"]
const profileKey = (id: string) => ["customers", "profile", id]

export const customerHistoryKey = (customerId: string, tab: string) => [
  ...profileKey(customerId),
  tab,
]

export function useCustomerList(params: CustomerListParams) {
  return useQuery({
    queryKey: [...LIST, params],
    queryFn: () => customersApi.list(params),
    // The old rows stay up while the next search or page loads.
    placeholderData: keepPreviousData,
  })
}

export function useCustomer(id: string) {
  const queryClient = useQueryClient()

  return useQuery({
    queryKey: profileKey(id),
    queryFn: () => customersApi.get(id),
    // Coming from the list, the name and status can show straight away.
    placeholderData: () =>
      queryClient
        .getQueriesData<Page<Customer>>({ queryKey: LIST })
        .flatMap(([, list]) => list?.items ?? [])
        .find((customer) => customer.id === id),
  })
}

/** One tab of a customer's profile, such as their complaints. */
export function useCustomerHistory<T>(
  tab: string,
  customerId: string,
  load: (customerId: string) => Promise<T>
) {
  return useQuery({
    queryKey: customerHistoryKey(customerId, tab),
    queryFn: () => load(customerId),
  })
}

export function useSetBlacklisted(customer: Customer) {
  const queryClient = useQueryClient()
  const label = getCustomerLabel(customer)

  return useMutation({
    mutationFn: (blacklisted: boolean) =>
      customersApi.setBlacklisted(customer.id, blacklisted),
    onSuccess: (updated) => {
      queryClient.setQueryData(profileKey(updated.id), updated)
      void queryClient.invalidateQueries({ queryKey: LIST })
      if (updated.blacklisted) {
        toast.success("Customer blacklisted", {
          description: `${label} can no longer use WhatsApp Banking.`,
        })
      } else {
        toast.success("Customer restored", {
          description: `${label} can use WhatsApp Banking again.`,
        })
      }
    },
    onError: (_error, blacklisted) => {
      toast.error(
        blacklisted
          ? "Customer could not be blacklisted"
          : "Customer could not be restored",
        { description: "Nothing has changed. Try again." }
      )
    },
  })
}
