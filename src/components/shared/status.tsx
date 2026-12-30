import type { ComponentProps, ReactNode } from "react"
import { cn } from "cn"
import {
  CircleAlertIcon,
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"

export type Tone = "ok" | "warn" | "bad" | "info" | "brand" | "neutral"

const toneClasses: Record<Tone, string> = {
  ok: "bg-ok-surface text-ok",
  warn: "bg-warn-surface text-warn",
  bad: "bg-bad-surface text-bad",
  info: "bg-info-surface text-info",
  brand: "bg-primary-tint text-primary-strong",
  neutral: "bg-secondary text-secondary-foreground",
}

const toneIcons: Record<Tone, LucideIcon> = {
  ok: CircleCheckIcon,
  warn: TriangleAlertIcon,
  bad: CircleAlertIcon,
  info: InfoIcon,
  brand: InfoIcon,
  neutral: InfoIcon,
}

/** Always give it a word: colour alone does not carry the meaning. */
export function StatusBadge({
  tone,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Badge>, "variant"> & { tone: Tone }) {
  const isStatus = tone !== "brand" && tone !== "neutral"

  return (
    <Badge
      className={cn("h-6 px-2.5", toneClasses[tone], className)}
      {...props}
    >
      {isStatus && (
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
      )}
      {children}
    </Badge>
  )
}

export function Banner({
  tone,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { tone: Tone; children: ReactNode }) {
  const Icon = toneIcons[tone]

  return (
    <div
      role={tone === "bad" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-lg px-4 py-3 text-sm font-medium",
        toneClasses[tone],
        className
      )}
      {...props}
    >
      <Icon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  )
}
