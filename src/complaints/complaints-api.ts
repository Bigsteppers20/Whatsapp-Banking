import { createDemoApi } from "@/complaints/demo-complaints"
import type { ComplaintsApi } from "@/complaints/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("complaints")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample complaints.
const unconnectedApi: ComplaintsApi = {
  list: refuse,
  listForCustomer: refuse,
  get: refuse,
  create: refuse,
  update: refuse,
  delete: refuse,
}

export const complaintsApi: ComplaintsApi = isDemo
  ? createDemoApi()
  : unconnectedApi
