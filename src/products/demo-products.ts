import { matchesSearch, paginate, wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"
import type { Product, ProductsApi, ProductSort } from "@/products/types"

// Sample data from the designs, used only by `pnpm dev`. The designs give one
// set of figures, so every product shares them.
const figures = {
  minimumBalance: 500,
  maximumAmount: 25_000,
  creditLimit: 3_000,
  monthlyFee: 12,
  maximumTerm: 5,
  feeWaiverAge: 60,
  earlyWithdrawalPenalty: 50,
  securityDeposit: 100,
  signupBonus: 20,
  managementFee: 40,
  minimumDeposit: 200,
  transactionLimit: 5_000,
  contributionLimit: 10_000,
}

const samples: Product[] = [
  {
    ...figures,
    id: "1",
    name: "Personal Loan",
    type: "Loan request",
    category: "Financial",
    interestRate: 20,
    createdAt: "2026-12-14",
  },
  {
    ...figures,
    id: "2",
    name: "Business Growth Loan",
    type: "Loan request",
    category: "Investment",
    interestRate: 18,
    createdAt: "2026-12-08",
  },
  {
    ...figures,
    id: "3",
    name: "Classic Credit Card",
    type: "Credit card",
    category: "Financial",
    interestRate: 24,
    createdAt: "2026-11-20",
  },
  {
    ...figures,
    id: "4",
    name: "Everyday Savings",
    type: "Savings",
    category: "Financial",
    interestRate: 5,
    createdAt: "2026-10-02",
  },
  {
    ...figures,
    id: "5",
    name: "Protected Savings Plan",
    type: "Savings",
    category: "Insurance",
    interestRate: 6,
    createdAt: "2026-09-15",
  },
]

const compare: Record<ProductSort, (a: Product, b: Product) => number> = {
  "Date created": (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  Name: (a, b) => a.name.localeCompare(b.name),
  Type: (a, b) => a.type.localeCompare(b.type),
  "Interest rate": (a, b) => b.interestRate - a.interestRate,
}

export function createDemoApi(): ProductsApi {
  let products = samples
  let nextId = 6

  function find(id: string) {
    const product = products.find((item) => item.id === id)
    if (!product) throw new NotFoundError()
    return product
  }

  return {
    async list({ search, type, sort, ...params }) {
      await wait()
      const found = products
        .filter(
          (item) =>
            matchesSearch(search, "", [item.name, item.type]) &&
            (!type || item.type === type)
        )
        .sort(compare[sort])
      return paginate(found, params)
    },
    async get(id) {
      await wait()
      return find(id)
    },
    async create(input) {
      await wait()
      const product: Product = {
        ...input,
        id: String(nextId++),
        createdAt: new Date().toISOString(),
      }
      products = [product, ...products]
      return product
    },
    async update(id, input) {
      await wait()
      const updated: Product = { ...find(id), ...input }
      products = products.map((item) => (item.id === id ? updated : item))
      return updated
    },
    async delete(id) {
      await wait()
      const deleted = find(id)
      products = products.filter((item) => item !== deleted)
    },
    async importFile() {
      // The demo takes the file but does not read it.
      await wait()
    },
  }
}
