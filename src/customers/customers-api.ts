import { createDemoApi } from "@/customers/demo-customers"
import type { CustomersApi } from "@/customers/types"
import { isDemo } from "@/lib/demo-mode"

const notConnected = async (): Promise<never> => {
  throw new Error("The customers service is not connected")
}

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample customers.
const unconnectedApi: CustomersApi = {
  list: notConnected,
  get: notConnected,
  setBlacklisted: notConnected,
  getChat: notConnected,
  getEscalations: notConnected,
  getAppointments: notConnected,
  getCardRequests: notConnected,
}

export const customersApi: CustomersApi = isDemo
  ? createDemoApi()
  : unconnectedApi
