import { createDemoApi } from "@/appointments/demo-appointments"
import type { AppointmentsApi } from "@/appointments/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("appointments")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample appointments.
const unconnectedApi: AppointmentsApi = {
  list: refuse,
  listForCustomer: refuse,
  create: refuse,
  cancel: refuse,
  delete: refuse,
}

export const appointmentsApi: AppointmentsApi = isDemo
  ? createDemoApi()
  : unconnectedApi
