import type { FormEventHandler, ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Link } from "react-router"

import type { PageLink } from "@/components/layout/toolbar"
import { IconTile } from "@/components/shared/icon-tile"
import { Banner } from "@/components/shared/status"
import { SubmitButton } from "@/components/shared/submit-button"
import { H4 } from "@/components/typography"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function FormSection({
  icon,
  title,
  children,
}: {
  icon: LucideIcon
  title: string
  children: ReactNode
}) {
  return (
    <section
      aria-label={title}
      className="grid gap-4 border-b p-6 md:grid-cols-[14rem_1fr] md:gap-8"
    >
      <div className="flex items-center gap-3 self-start">
        <IconTile icon={icon} />
        <H4>{title}</H4>
      </div>
      <div className="flex min-w-0 flex-col gap-4">{children}</div>
    </section>
  )
}

/** Two fields side by side, stacked on narrow screens. */
export function FieldRow({ children }: { children: ReactNode }) {
  return <div className="grid items-start gap-4 sm:grid-cols-2">{children}</div>
}

/** A full-page form made of `FormSection`s, with its buttons at the end. */
export function FormCard({
  errors,
  cancelLink,
  submitLabel,
  pendingLabel,
  pending,
  onSubmit,
  children,
}: {
  errors: Record<string, string | undefined>
  cancelLink: Pick<PageLink, "to" | "state">
  submitLabel: string
  pendingLabel: string
  pending: boolean
  onSubmit: FormEventHandler<HTMLFormElement>
  children: ReactNode
}) {
  return (
    <Card className="py-0">
      <form noValidate onSubmit={onSubmit}>
        {Object.values(errors).some(Boolean) && (
          <div className="px-6 pt-6">
            <Banner tone="bad">
              Some details are missing or incorrect. Check the fields marked
              below.
            </Banner>
          </div>
        )}
        {children}
        <div className="flex justify-end gap-2 px-6 py-4">
          <Link
            {...cancelLink}
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </Link>
          <SubmitButton pending={pending} pendingLabel={pendingLabel}>
            {submitLabel}
          </SubmitButton>
        </div>
      </form>
    </Card>
  )
}
