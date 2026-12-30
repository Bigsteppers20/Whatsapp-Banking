import { createDemoApi } from "@/branches/demo-branches"
import type { BranchesApi } from "@/branches/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("branches")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample branches.
const unconnectedApi: BranchesApi = {
  list: refuse,
  get: refuse,
  create: refuse,
  update: refuse,
  delete: refuse,
  importFile: refuse,
}

export const branchesApi: BranchesApi = isDemo
  ? createDemoApi()
  : unconnectedApi
