import { Link } from "react-router"

import { H1, Muted } from "@/components/typography"
import { buttonVariants } from "@/components/ui/button"
import { usePageTitle } from "@/hooks/use-page-title"

export function NotFoundPage() {
  usePageTitle("Page not found")

  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-4 p-6 text-center">
      <H1>Page not found</H1>
      <Muted>The address may be wrong, or the page may have moved.</Muted>
      <Link to="/" className={buttonVariants()}>
        Go to dashboard
      </Link>
    </main>
  )
}
