import { createDemoApi } from "@/card-requests/demo-card-requests"
import type { CardRequestsApi } from "@/card-requests/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("card requests")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample card requests.
const unconnectedApi: CardRequestsApi = {
  list: refuse,
  listForCustomer: refuse,
  get: refuse,
  create: refuse,
  update: refuse,
  decide: refuse,
}

export const cardRequestsApi: CardRequestsApi = isDemo
  ? createDemoApi()
  : unconnectedApi
