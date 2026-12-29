import { useEffect } from "react"

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title = `${title} | WhatsApp Banking Back Office`
  }, [title])
}
