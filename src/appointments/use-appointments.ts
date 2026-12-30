import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { appointmentsApi } from "@/appointments/appointments-api"
import type { Appointment, AppointmentListParams } from "@/appointments/types"
import { getCustomerLabel } from "@/customers/types"
import { customerHistoryKey } from "@/customers/use-customers"
import { formatDateTime } from "@/lib/format"

const LIST = ["appointments", "list"]

/** Who an appointment is with, for headings and messages. */
export function getAppointmentLabel({ customerName, phone }: Appointment) {
  return getCustomerLabel({ name: customerName, phone })
}

/** Reloads everywhere a changed appointment can be seen. */
function refreshLists(queryClient: QueryClient, customerId: string | null) {
  void queryClient.invalidateQueries({ queryKey: LIST })
  if (customerId) {
    void queryClient.invalidateQueries({
      queryKey: customerHistoryKey(customerId, "appointments"),
    })
  }
}

export function useAppointmentList(params: AppointmentListParams) {
  return useQuery({
    queryKey: [...LIST, params],
    queryFn: () => appointmentsApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useCreateAppointment() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: appointmentsApi.create,
    onSuccess: (created) => {
      refreshLists(queryClient, created.customerId)
      toast.success("Appointment scheduled", {
        description: `${getAppointmentLabel(created)} is booked for ${formatDateTime(created.startsAt)}.`,
      })
    },
    onError: () => {
      toast.error("Appointment could not be scheduled", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useCancelAppointment(appointment: Appointment) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => appointmentsApi.cancel(appointment.id),
    onSuccess: () => {
      refreshLists(queryClient, appointment.customerId)
      toast.success("Appointment cancelled", {
        description: `The booking for ${getAppointmentLabel(appointment)} has been cancelled.`,
      })
    },
    onError: () => {
      toast.error("Appointment could not be cancelled", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}

export function useDeleteAppointment(appointment: Appointment) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => appointmentsApi.delete(appointment.id),
    onSuccess: () => {
      refreshLists(queryClient, appointment.customerId)
      toast.success("Appointment deleted", {
        description: `The appointment for ${getAppointmentLabel(appointment)} has been removed.`,
      })
    },
    onError: () => {
      toast.error("Appointment could not be deleted", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
