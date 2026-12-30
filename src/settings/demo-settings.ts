import { wait } from "@/lib/demo"
import { weekdays } from "@/lib/working-hours"
import type {
  Preferences,
  Settings,
  SettingsApi,
  WorkingDay,
} from "@/settings/types"

// Sample data from the designs, used only by `pnpm dev`.
const defaults: Preferences = {
  language: "English",
  currency: "USD ($)",
  timeZone: "GMT",
}

const account: Settings["account"] = {
  id: "00000000-0000-4000-8000-000000000002",
  status: "Active",
  lastLoginAt: "2026-12-22T09:00",
  createdAt: "2026-01-05T08:30",
}

const closureReasons: Partial<Record<WorkingDay["day"], string>> = {
  Friday: "Staff training",
  Saturday: "Weekend",
  Sunday: "Weekend",
}

const createWeek = () =>
  weekdays.map((day): WorkingDay => {
    const closureReason = closureReasons[day] ?? ""
    return {
      day,
      isOpen: !closureReason,
      opensAt: "09:00",
      closesAt: closureReason === "Weekend" ? "17:00" : "14:00",
      closureReason,
    }
  })

export function createDemoApi(): SettingsApi {
  let preferences = defaults
  let week = createWeek()

  return {
    async get() {
      await wait()
      return { account, preferences }
    },
    async savePreferences(next) {
      await wait()
      preferences = next
      return preferences
    },
    async resetPreferences() {
      await wait()
      preferences = defaults
      return preferences
    },
    async listHours() {
      await wait()
      return week
    },
    async saveHours(days) {
      await wait()
      week = weekdays.flatMap(
        (day) => [...days, ...week].find((item) => item.day === day) ?? []
      )
    },
    async deleteHours(day) {
      await wait()
      week = week.filter((item) => item.day !== day)
    },
  }
}
