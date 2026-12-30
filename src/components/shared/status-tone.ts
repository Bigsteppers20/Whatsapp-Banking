import type { Tone } from "@/components/shared/status"

/** One tone per status word, so a word looks the same on every page. */
export const statusTone = {
  Active: "ok",
  Verified: "ok",
  Resolved: "ok",
  Completed: "ok",
  Success: "ok",
  Positive: "ok",
  Ready: "ok",
  "Not verified": "warn",
  Medium: "warn",
  "In progress": "warn",
  Pending: "warn",
  Rescheduled: "warn",
  Processing: "warn",
  Blacklisted: "bad",
  High: "bad",
  Failed: "bad",
  Cancelled: "bad",
  Rejected: "bad",
  Negative: "bad",
  Urgent: "bad",
  Frustrated: "bad",
  Open: "info",
  Scheduled: "info",
  Delivered: "info",
  Uploading: "info",
  Approved: "ok",
  Low: "neutral",
  Neutral: "neutral",
  "No show": "neutral",
  Inactive: "neutral",
  Closed: "neutral",
  Regular: "neutral",
} satisfies Record<string, Tone>

export type StatusWord = keyof typeof statusTone

/** Limits a type to words that have a tone. */
export type Status<Word extends StatusWord> = Word
