import { Fragment } from "react"
import { Link } from "react-router"
import {
  ArrowLeftIcon,
  BellIcon,
  GlobeIcon,
  LogOutIcon,
  MoonIcon,
  SlidersHorizontalIcon,
  SmartphoneIcon,
  SunIcon,
} from "lucide-react"

import { useAuth } from "@/auth/auth-context"
import { useCustomerPhone } from "@/components/layout/customer-phone-context"
import { languages, useLanguage } from "@/components/layout/language-context"
import { PersonAvatar } from "@/components/shared/person-avatar"
import { useTheme } from "@/components/theme/theme-context"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { isDemo } from "@/lib/demo-mode"

export type PageLink = {
  label: string
  to: string
  /** History state to go back with, such as a list's search. */
  state?: unknown
}

const iconButton = buttonVariants({
  variant: "ghost",
  size: "icon",
  className: "rounded-full",
})

function LanguageMenu() {
  const { language, setLanguage } = useLanguage()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Language: ${language}`}
        className={iconButton}
      >
        <GlobeIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40">
        <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
          {languages.map((option) => (
            <DropdownMenuRadioItem key={option} value={option} closeOnClick>
              {option}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function ThemeButton() {
  const { theme, setTheme } = useTheme()
  const next = theme === "dark" ? "light" : "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      aria-label={`Switch to ${next} theme`}
      onClick={() => setTheme(next)}
    >
      {theme === "dark" ? <SunIcon aria-hidden /> : <MoonIcon aria-hidden />}
    </Button>
  )
}

/** Left out on small screens, where the button on the Chat page is enough. */
function CustomerPhoneButton() {
  const { openPhone } = useCustomerPhone()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full max-sm:hidden"
      aria-label="Customer phone"
      onClick={openPhone}
    >
      <SmartphoneIcon aria-hidden />
    </Button>
  )
}

// TODO: list real notifications once there is a source for them.
function NotificationsButton() {
  return (
    <Popover>
      <PopoverTrigger aria-label="Notifications" className={iconButton}>
        <BellIcon aria-hidden />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72">
        <PopoverHeader>
          <PopoverTitle>Notifications</PopoverTitle>
          <PopoverDescription>You have no notifications.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}

function AccountMenu() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <>
      <div className="ml-2 hidden text-right text-sm leading-tight md:block">
        <p className="font-medium">{user.name}</p>
        <p className="text-xs text-muted-foreground">{user.role}</p>
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Account menu"
          className="ml-1 rounded-full focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <PersonAvatar name={user.name} className="size-8" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <div className="px-1.5 py-1.5 text-sm">
            <p className="font-medium">{user.name}</p>
            <p className="truncate text-muted-foreground">{user.email}</p>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem render={<Link to="/settings" />}>
            <SlidersHorizontalIcon aria-hidden />
            Settings
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link to="/logout" />}>
            <LogOutIcon aria-hidden />
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}

export function Toolbar({
  title,
  parents,
}: {
  title: string
  parents: PageLink[]
}) {
  const parent = parents.at(-1)

  return (
    <header className="sticky top-0 z-20 border-b bg-background md:rounded-t-2xl">
      <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center gap-1 px-4 md:px-8">
        <SidebarTrigger size="icon" className="-ml-2.5 rounded-full" />
        {parent && (
          <Link
            to={parent.to}
            state={parent.state}
            aria-label={`Back to ${parent.label}`}
            className={iconButton}
          >
            <ArrowLeftIcon aria-hidden />
          </Link>
        )}
        <Breadcrumb className="ml-1 min-w-0 flex-1 max-sm:invisible">
          <BreadcrumbList className="flex-nowrap">
            {parents.map(({ label, to, state }) => (
              <Fragment key={to}>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link to={to} state={state} />}>
                    {label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="truncate">{title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        {isDemo && <CustomerPhoneButton />}
        <LanguageMenu />
        <ThemeButton />
        <NotificationsButton />
        <AccountMenu />
      </div>
    </header>
  )
}
