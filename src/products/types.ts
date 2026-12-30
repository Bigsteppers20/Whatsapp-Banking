import type { Page, PageParams } from "@/lib/paging"

export const productTypes = ["Loan request", "Credit card", "Savings"] as const
export type ProductType = (typeof productTypes)[number]

export const productCategories = [
  "Financial",
  "Investment",
  "Insurance",
] as const
export type ProductCategory = (typeof productCategories)[number]

type Unit = "money" | "years" | "age"

/** The numbers every product has, grouped as they are shown and edited. */
export const productFigures = [
  {
    title: "Financial details",
    fields: [
      { name: "minimumBalance", label: "Minimum balance", unit: "money" },
      { name: "maximumAmount", label: "Maximum amount", unit: "money" },
      { name: "creditLimit", label: "Credit limit", unit: "money" },
      { name: "monthlyFee", label: "Monthly fee", unit: "money" },
    ],
  },
  {
    title: "Terms and conditions",
    fields: [
      { name: "maximumTerm", label: "Maximum term (years)", unit: "years" },
      { name: "feeWaiverAge", label: "Fee waiver age", unit: "age" },
      {
        name: "earlyWithdrawalPenalty",
        label: "Early withdrawal penalty",
        unit: "money",
      },
      { name: "securityDeposit", label: "Security deposit", unit: "money" },
    ],
  },
  {
    title: "Additional benefits",
    fields: [
      { name: "signupBonus", label: "Signup bonus", unit: "money" },
      { name: "managementFee", label: "Management fee", unit: "money" },
      { name: "minimumDeposit", label: "Minimum deposit", unit: "money" },
      { name: "transactionLimit", label: "Transaction limit", unit: "money" },
      { name: "contributionLimit", label: "Contribution limit", unit: "money" },
    ],
  },
] as const satisfies {
  title: string
  fields: { name: string; label: string; unit: Unit }[]
}[]

export type ProductFigure =
  (typeof productFigures)[number]["fields"][number]["name"]

export type Product = {
  id: string
  name: string
  type: ProductType
  category: ProductCategory
  /** A percentage: 20 is 20%. */
  interestRate: number
  createdAt: string
} & Record<ProductFigure, number>

export type ProductInput = Omit<Product, "id" | "createdAt">

export const productSorts = [
  "Date created",
  "Name",
  "Type",
  "Interest rate",
] as const
export type ProductSort = (typeof productSorts)[number]

export type ProductListParams = PageParams & {
  search: string
  type: ProductType | null
  /** Newest and highest first. Names and types go from A to Z. */
  sort: ProductSort
}

export interface ProductsApi {
  list(params: ProductListParams): Promise<Page<Product>>
  /** Rejects with NotFoundError when there is no such product. */
  get(id: string): Promise<Product>
  create(input: ProductInput): Promise<Product>
  update(id: string, input: ProductInput): Promise<Product>
  delete(id: string): Promise<void>
  /** Hands over a CSV or Excel file. Its products are added once it is read. */
  importFile(file: File): Promise<void>
}
