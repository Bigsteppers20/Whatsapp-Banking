import { useState, type CSSProperties } from "react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { Outlet } from "react-router"

import { AppSidebar } from "@/components/layout/app-sidebar"
import { LanguageProvider } from "@/components/layout/language-context"
import { SidebarProvider } from "@/components/ui/sidebar"

const sidebarWidths = {
  "--sidebar-width": "16rem",
  "--sidebar-width-icon": "4rem",
} as CSSProperties

// SidebarProvider saves the choice in this cookie but does not read it back.
function readSidebarOpen() {
  return !document.cookie.includes("sidebar_state=false")
}

function createQueryClient() {
  return new QueryClient({
    defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
  })
}

export function AppLayout() {
  // Lives as long as the session, so logging out drops all loaded bank data.
  const [queryClient] = useState(createQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <SidebarProvider
          defaultOpen={readSidebarOpen()}
          style={sidebarWidths}
          className="bg-sidebar-surface"
        >
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col bg-background md:my-2 md:mr-2 md:rounded-2xl">
            <Outlet />
          </div>
        </SidebarProvider>
      </LanguageProvider>
    </QueryClientProvider>
  )
}
