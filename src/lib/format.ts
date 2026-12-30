import { format, isThisYear, isToday, isYesterday, parseISO } from "date-fns"

/** "10 Dec 2026" */
export function formatDate(iso: string) {
  return format(parseISO(iso), "d MMM yyyy")
}

/** "10 Dec 2026, 15:36" */
export function formatDateTime(iso: string) {
  return format(parseISO(iso), "d MMM yyyy, HH:mm")
}

/** "Tuesday, 22 Dec 2026" */
export function formatDay(iso: string) {
  return format(parseISO(iso), "EEEE, d MMM yyyy")
}

/** As short as it can be: "15:36" today, "Yesterday", then "18 Dec". */
export function formatRecent(iso: string) {
  const date = parseISO(iso)
  if (isToday(date)) return formatTime(iso)
  if (isYesterday(date)) return "Yesterday"
  return isThisYear(date) ? format(date, "d MMM") : formatDate(iso)
}

/** The value of a date input: "2026-12-10" */
export function toDateInput(iso: string) {
  return format(parseISO(iso), "yyyy-MM-dd")
}

/** "$2,400", or "$2,400.50" when there are cents. */
export function formatMoney(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  })
}

/** "860 KB" or "2.4 MB" */
export function formatFileSize(bytes: number) {
  return bytes < 1_000_000
    ? `${Math.max(1, Math.round(bytes / 1000))} KB`
    : `${(bytes / 1_000_000).toFixed(1)} MB`
}

/** "card request" becomes "Card request". */
export function capitalize(text: string) {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** "15:36". Also the value of a time input. */
export function formatTime(iso: string) {
  return format(parseISO(iso), "HH:mm")
}
