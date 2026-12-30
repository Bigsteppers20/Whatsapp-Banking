import type { ComponentProps, ReactNode } from "react"
import { Link } from "react-router"
import { cn } from "cn"

import { Banner } from "@/components/shared/status"
import { H1, Muted } from "@/components/typography"
import { usePageTitle } from "@/hooks/use-page-title"

export function AuthForm({
  icon,
  title,
  description,
  error,
  children,
  ...props
}: ComponentProps<"form"> & {
  icon?: ReactNode
  title: string
  description: ReactNode
  error?: string
}) {
  usePageTitle(title)

  return (
    <form noValidate className="flex w-full max-w-sm flex-col gap-5" {...props}>
      <div className="mb-2 flex flex-col items-center gap-2 text-center">
        {icon}
        <H1>{title}</H1>
        <Muted>{description}</Muted>
      </div>
      {error && <Banner tone="bad">{error}</Banner>}
      {children}
    </form>
  )
}

export function AuthLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={cn(
        "rounded-sm text-sm font-medium text-primary underline underline-offset-4 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
        className
      )}
      {...props}
    />
  )
}
