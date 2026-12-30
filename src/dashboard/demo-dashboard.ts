import type { DashboardApi, MonthSummary } from "@/dashboard/types"
import { wait } from "@/lib/demo"

// Sample data from the designs, used only by `pnpm dev`. Each month is a share
// of December. There is nothing from before 2026.
const FIRST_YEAR = 2026
const shares = [
  0.42, 0.45, 0.51, 0.55, 0.6, 0.64, 0.7, 0.74, 0.79, 0.86, 0.93, 1,
]
const december: [name: string, sessions: number][] = [
  ["Banking", 540],
  ["Service booking", 312],
  ["Branch locator", 186],
  ["Database", 148],
  ["Intra transfers", 98],
]

function createMonth(share: number): MonthSummary {
  const categories = december.map(([name, sessions]) => ({
    name,
    sessions: Math.round(sessions * share),
  }))
  const sessions = categories.reduce((sum, item) => sum + item.sessions, 0)
  const messages = sessions * 5
  const positive = Math.round(412 * share)
  const negative = Math.round(96 * share)

  return {
    sessions,
    messages,
    sentiment: {
      positive,
      // Only the customer's half of the messages has a sentiment.
      neutral: Math.round(messages / 2) - positive - negative,
      negative,
    },
    categories,
    languages: [
      { name: "English", percent: 72 },
      { name: "French", percent: 19 },
      { name: "Portuguese", percent: 9 },
    ],
  }
}

export function createDemoApi(): DashboardApi {
  return {
    async getMonth(month) {
      await wait()
      const [year, number] = month.split("-").map(Number)
      return year < FIRST_YEAR ? null : createMonth(shares[number - 1])
    },
  }
}
