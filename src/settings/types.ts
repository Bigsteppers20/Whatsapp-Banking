import type { Language } from "@/components/layout/language-context"
import type { StatusWord } from "@/components/shared/status-tone"
import type { DayHours, Weekday } from "@/lib/working-hours"

export const currencies = ["USD ($)", "STN (Db)"] as const
export type Currency = (typeof currencies)[number]

export const timeZones = ["UTC", "GMT", "EST"] as const
export type TimeZone = (typeof timeZones)[number]

/** Saved with the account. Amounts and times do not follow them yet. */
export type Preferences = {
  language: Language
  currency: Currency
  timeZone: TimeZone
}

export type Settings = {
  account: {
    id: string
    status: Extract<StatusWord, "Active" | "Inactive">
    lastLoginAt: string
    createdAt: string
  }
  preferences: Preferences
}

/** When the bank answers customers on one day of the week. */
export type WorkingDay = DayHours & {
  /** Why it is closed. Empty when open or not given. */
  closureReason: string
}

export interface SettingsApi {
  get(): Promise<Settings>
  savePreferences(preferences: Preferences): Promise<Preferences>
  /** Goes back to the defaults and returns them. */
  resetPreferences(): Promise<Preferences>
  /** Monday first. Days without hours are left out. */
  listHours(): Promise<WorkingDay[]>
  /** Replaces the hours of every day given. */
  saveHours(days: WorkingDay[]): Promise<void>
  deleteHours(day: Weekday): Promise<void>
}
