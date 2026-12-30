import { keepPreviousData, useQuery } from "@tanstack/react-query"

import { dashboardApi } from "@/dashboard/dashboard-api"

export function useMonthSummary(month: string) {
  return useQuery({
    queryKey: ["dashboard", month],
    queryFn: () => dashboardApi.getMonth(month),
    // The last month stays up, dimmed, while the next one loads.
    placeholderData: keepPreviousData,
  })
}
