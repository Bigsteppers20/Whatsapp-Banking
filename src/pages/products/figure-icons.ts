import {
  BanknoteIcon,
  GiftIcon,
  ScrollTextIcon,
  type LucideIcon,
} from "lucide-react"

import type { productFigures } from "@/products/types"

type FigureTitle = (typeof productFigures)[number]["title"]

/** The icon beside each group of figures, by its title. */
export const figureIcons: Record<FigureTitle, LucideIcon> = {
  "Financial details": BanknoteIcon,
  "Terms and conditions": ScrollTextIcon,
  "Additional benefits": GiftIcon,
}
