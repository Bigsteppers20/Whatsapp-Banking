import { Link, useLocation } from "react-router"

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { navigation } from "@/components/layout/navigation"
import { BrandMark } from "@/components/shared/brand-mark"

export function AppSidebar() {
  const { pathname } = useLocation()
  const { setOpenMobile } = useSidebar()

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-16 justify-center overflow-hidden px-4">
        {/* Collapsed, the frame crops the logo down to its symbol. */}
        <div className="overflow-hidden group-data-[collapsible=icon]:w-8">
          <BrandMark inverted className="h-8" />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <nav aria-label="Main">
          {navigation.map((group) => (
            <SidebarGroup key={group.label} className="px-3">
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarMenu className="gap-1">
                {group.items.map(({ path, label, icon: Icon }) => {
                  const isActive =
                    pathname === path ||
                    (path !== "/" && pathname.startsWith(`${path}/`))

                  return (
                    <SidebarMenuItem key={path}>
                      <SidebarMenuButton
                        isActive={isActive}
                        tooltip={label}
                        className="h-10 gap-3 rounded-lg px-3 group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:px-3! data-active:before:absolute data-active:before:inset-y-2.5 data-active:before:left-0 data-active:before:w-[3px] data-active:before:rounded-full data-active:before:bg-sidebar-primary"
                        render={
                          <Link
                            to={path}
                            aria-current={isActive ? "page" : undefined}
                            onClick={() => setOpenMobile(false)}
                          />
                        }
                      >
                        <Icon aria-hidden />
                        <span>{label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>
    </Sidebar>
  )
}
