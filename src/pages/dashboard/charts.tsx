import { cn } from "cn"

import type { MonthSummary } from "@/dashboard/types"

/** Horizontal bars, each with its name and number written out. */
export function BarList({
  bars,
  max,
}: {
  bars: { name: string; value: number; label: string }[]
  /** The value of a full bar. */
  max: number
}) {
  return (
    <ul className="flex h-full flex-col justify-between gap-5 text-sm">
      {bars.map(({ name, value, label }) => (
        <li key={name} className="flex flex-col gap-2">
          <div className="flex justify-between gap-4">
            <span>{name}</span>
            <span className="font-medium tabular-nums">{label}</span>
          </div>
          <div
            aria-hidden
            className="h-2 overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-chart-1"
              style={{ width: `${max > 0 ? (value / max) * 100 : 0}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

const sentiments = [
  { key: "positive", name: "Positive", color: "bg-ok" },
  { key: "neutral", name: "Neutral", color: "bg-chart-3" },
  { key: "negative", name: "Negative", color: "bg-bad" },
] as const

/** One bar split by sentiment, with a legend that has the numbers. */
export function SentimentChart({ sentiment }: Pick<MonthSummary, "sentiment">) {
  const total = sentiments.reduce((sum, { key }) => sum + sentiment[key], 0)
  const getPercent = (count: number) =>
    total > 0 ? Math.round((count / total) * 100) : 0

  return (
    <div className="flex flex-col gap-4 text-sm">
      <div
        aria-hidden
        className="flex h-3 gap-0.5 overflow-hidden rounded-full"
      >
        {sentiments.map(({ key, color }) => (
          <div
            key={key}
            className={color}
            style={{ flexGrow: sentiment[key], flexBasis: 0 }}
          />
        ))}
      </div>
      <ul className="flex flex-col gap-2">
        {sentiments.map(({ key, name, color }) => (
          <li key={key} className="flex items-center gap-2">
            <span aria-hidden className={cn("size-2.5 rounded-full", color)} />
            {name}
            <span className="ml-auto text-muted-foreground tabular-nums">
              {getPercent(sentiment[key])}%
            </span>
            <span className="w-14 text-right font-medium tabular-nums">
              {sentiment[key].toLocaleString("en")}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
