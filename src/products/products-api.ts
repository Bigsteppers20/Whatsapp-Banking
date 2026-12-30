import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"
import { createDemoApi } from "@/products/demo-products"
import type { ProductsApi } from "@/products/types"

const refuse = notConnected("products")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample products.
const unconnectedApi: ProductsApi = {
  list: refuse,
  get: refuse,
  create: refuse,
  update: refuse,
  delete: refuse,
  importFile: refuse,
}

export const productsApi: ProductsApi = isDemo
  ? createDemoApi()
  : unconnectedApi
