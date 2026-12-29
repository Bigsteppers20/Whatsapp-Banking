import {
  BotIcon,
  CalendarIcon,
  CreditCardIcon,
  FlagIcon,
  LayoutDashboardIcon,
  MapPinIcon,
  MessageCircleIcon,
  PackageIcon,
  SlidersHorizontalIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react"

export type NavigationItem = {
  path: string
  label: string
  /** Page title, where it differs from the menu label. */
  title?: string
  icon: LucideIcon
}

export type NavigationGroup = {
  label: string
  items: NavigationItem[]
}

export const navigation: NavigationGroup[] = [
  {
    label: "Operate",
    items: [
      { path: "/", label: "Dashboard", icon: LayoutDashboardIcon },
      { path: "/chat", label: "Chat", icon: MessageCircleIcon },
      { path: "/customers", label: "Customers", icon: UsersIcon },
      { path: "/complaints", label: "Complaints", icon: FlagIcon },
      { path: "/appointments", label: "Appointments", icon: CalendarIcon },
      { path: "/card-requests", label: "Card requests", icon: CreditCardIcon },
    ],
  },
  {
    label: "Govern",
    items: [
      { path: "/agent-bot", label: "Agent bot", icon: BotIcon },
      { path: "/products", label: "Products", icon: PackageIcon },
      {
        path: "/branches",
        label: "Branches",
        title: "Branch list",
        icon: MapPinIcon,
      },
    ],
  },
  {
    label: "Access",
    items: [
      { path: "/settings", label: "Settings", icon: SlidersHorizontalIcon },
    ],
  },
]
