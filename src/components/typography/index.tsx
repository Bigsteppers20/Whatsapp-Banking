import type { ComponentProps } from "react"
import { cn } from "cn"

export function H1({ className, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      className={cn(
        "text-3xl font-semibold tracking-tight text-balance",
        className
      )}
      {...props}
    />
  )
}

export function H2({ className, ...props }: ComponentProps<"h2">) {
  return (
    <h2
      className={cn("text-2xl font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

export function H3({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      className={cn("text-xl font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

export function H4({ className, ...props }: ComponentProps<"h4">) {
  return <h4 className={cn("text-base font-semibold", className)} {...props} />
}

export function Lead({ className, ...props }: ComponentProps<"p">) {
  return (
    <p className={cn("text-lg text-muted-foreground", className)} {...props} />
  )
}

export function P({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-base leading-7", className)} {...props} />
}

export function Muted({ className, ...props }: ComponentProps<"p">) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)} {...props} />
  )
}

/** Names a group in small capitals. */
export function Eyebrow({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-xs font-semibold tracking-wider text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}
