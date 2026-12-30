import { createDemoApi } from "@/customers/demo-customers"
import type { CustomersApi } from "@/customers/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("customers")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample customers.
const unconnectedApi: CustomersApi = {
  list: refuse,
  get: refuse,
  setBlacklisted: refuse,
  getChat: refuse,
  getEscalations: refuse,
}

export const customersApi: CustomersApi = isDemo
  ? createDemoApi()
  : unconnectedApi
