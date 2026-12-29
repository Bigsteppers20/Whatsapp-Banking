import { createDemoApi } from "@/complaints/demo-complaints"
import type { ComplaintsApi } from "@/complaints/types"
import { isDemo } from "@/lib/demo-mode"

const notConnected = async (): Promise<never> => {
  throw new Error("The complaints service is not connected")
}

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample complaints.
const unconnectedApi: ComplaintsApi = {
  list: notConnected,
  listForCustomer: notConnected,
  get: notConnected,
  create: notConnected,
  update: notConnected,
  delete: notConnected,
}

export const complaintsApi: ComplaintsApi = isDemo
  ? createDemoApi()
  : unconnectedApi
