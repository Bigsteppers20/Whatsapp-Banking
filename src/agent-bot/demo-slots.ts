import {
  addDays,
  format,
  isTomorrow,
  parse,
  setHours,
  startOfToday,
} from "date-fns"

import { formatDay, formatTime } from "@/lib/format"
import type { WorkingDay } from "@/settings/types"

// Appointment times for the scripted answers, from the working hours in Settings.

type Slot = { startsAt: string; label: string }

const createSlot = (date: Date): Slot => {
  const startsAt = date.toISOString()
  return { startsAt, label: `${formatDay(startsAt)}, ${formatTime(startsAt)}` }
}

/** The days of the next week that the bank is open. */
function getOpenDays(hours: WorkingDay[]) {
  return Array.from({ length: 7 }, (_, index) =>
    addDays(startOfToday(), index + 1)
  ).flatMap((date) => {
    const day = hours.find((item) => item.day === format(date, "EEEE"))
    return day?.isOpen ? [{ ...day, date }] : []
  })
}

const at = (date: Date, time: string) => parse(time, "HH:mm", date)

/** The times to offer: one on each of the next three open days. */
export function getSlots(hours: WorkingDay[]) {
  return getOpenDays(hours)
    .slice(0, 3)
    .map(({ date, opensAt, closesAt }) => {
      const time = opensAt <= "10:00" && "10:00" < closesAt ? "10:00" : opensAt
      return createSlot(at(date, time))
    })
}

/**
 * Reads an offered time, or something like "Monday at 10:00" or "tomorrow 2pm".
 * Null when there is no day or time in it.
 */
export function readSlot(text: string, hours: WorkingDay[]) {
  const offered = getSlots(hours).find(({ label }) => label === text)
  if (offered) return offered

  const words = text.toLowerCase()
  const date = Array.from({ length: 7 }, (_, index) =>
    addDays(startOfToday(), index + 1)
  ).find(
    (day) =>
      words.includes(format(day, "EEE").toLowerCase()) ||
      (isTomorrow(day) && words.includes("tomorrow"))
  )
  const time = [...words.matchAll(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\b/g)].at(
    -1
  )
  if (!date || !time) return null

  const [, hourText, minutes = "00", half] = time
  const hour = (Number(hourText) % (half ? 12 : 24)) + (half === "pm" ? 12 : 0)
  const wanted = `${format(setHours(date, hour), "HH")}:${minutes}`
  const day = getOpenDays(hours).find(
    (item) => item.date.getTime() === date.getTime()
  )
  if (!day || wanted < day.opensAt || wanted >= day.closesAt) return "closed"
  return createSlot(at(date, wanted))
}
