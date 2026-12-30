import { createDemoApi } from "@/dashboard/demo-dashboard"
import type { DashboardApi } from "@/dashboard/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample numbers.
const unconnectedApi: DashboardApi = { getMonth: notConnected("dashboard") }

export const dashboardApi: DashboardApi = isDemo
  ? createDemoApi()
  : unconnectedApi
