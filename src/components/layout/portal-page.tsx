import type { ReactNode } from "react"

import { Toolbar, type PageLink } from "@/components/layout/toolbar"
import { Eyebrow, H1, Muted } from "@/components/typography"
import { usePageTitle } from "@/hooks/use-page-title"

/** The frame for every page: toolbar, title block, then the content column. */
export function PortalPage({
  eyebrow,
  title,
  subtitle,
  media,
  actions,
  parents = [],
  children,
}: {
  eyebrow?: string
  title: string
  /** One sentence. */
  subtitle?: ReactNode
  /** An `IconTile` or avatar beside the title of a record. */
  media?: ReactNode
  actions?: ReactNode
  /** Pages above this one, outermost first. Adds breadcrumbs and a back button. */
  parents?: PageLink[]
  children: ReactNode
}) {
  usePageTitle(title)

  return (
    <>
      <Toolbar title={title} parents={parents} />
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-6 px-4 py-8 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            {media}
            <div className="flex min-w-0 flex-col gap-1">
              {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
              <H1>{title}</H1>
              {subtitle && <Muted>{subtitle}</Muted>}
            </div>
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </>
  )
}
