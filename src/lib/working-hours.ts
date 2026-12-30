export const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const
export type Weekday = (typeof weekdays)[number]

/** Times are "09:00". */
export type TimeRange = { opensAt: string; closesAt: string }

export type DayHours = TimeRange & {
  day: Weekday
  isOpen: boolean
}

/** What is wrong with a day's times, if anything. */
export function getTimeRangeError({ opensAt, closesAt }: TimeRange) {
  if (!opensAt || !closesAt) return "Choose both times"
  if (closesAt <= opensAt) return "Closing time must be after opening time"
  return undefined
}
