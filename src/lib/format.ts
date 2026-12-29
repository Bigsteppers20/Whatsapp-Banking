import { format, parseISO } from "date-fns"

/** "10 Dec 2026" */
export function formatDate(iso: string) {
  return format(parseISO(iso), "d MMM yyyy")
}

/** "10 Dec 2026, 15:36" */
export function formatDateTime(iso: string) {
  return format(parseISO(iso), "d MMM yyyy, HH:mm")
}

/** The value of a date input: "2026-12-10" */
export function toDateInput(iso: string) {
  return format(parseISO(iso), "yyyy-MM-dd")
}

/** "15:36". Also the value of a time input. */
export function formatTime(iso: string) {
  return format(parseISO(iso), "HH:mm")
}
