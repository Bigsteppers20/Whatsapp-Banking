import type { Language } from "@/components/layout/language-context"

/** What happened in one month. */
export type MonthSummary = {
  sessions: number
  messages: number
  /** How many messages sounded like each. */
  sentiment: { positive: number; neutral: number; negative: number }
  /** What the chat sessions were about, most first. */
  categories: { name: string; sessions: number }[]
  /** Percentages, highest first. */
  languages: { name: Language; percent: number }[]
}

export interface DashboardApi {
  /** `month` looks like "2026-12". Null when nothing happened in it. */
  getMonth(month: string): Promise<MonthSummary | null>
}
