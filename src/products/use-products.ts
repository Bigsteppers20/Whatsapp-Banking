import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { productsApi } from "@/products/products-api"
import type { Product, ProductInput, ProductListParams } from "@/products/types"

const LIST = ["products", "list"]
const detailKey = (id: string) => ["products", "detail", id]

export function useProductList(params: ProductListParams) {
  return useQuery({
    queryKey: [...LIST, params],
    queryFn: () => productsApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => productsApi.get(id),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: productsApi.create,
    onSuccess: ({ name }) => {
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("Product saved", {
        description: `${name} is now in your product list.`,
      })
    },
    onError: () => {
      toast.error("Product could not be created", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useUpdateProduct(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ProductInput) => productsApi.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(id), updated)
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("Changes saved", {
        description: `${updated.name} has been updated.`,
      })
    },
    onError: () => {
      toast.error("Product could not be updated", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useDeleteProduct({ id, name }: Product) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => productsApi.delete(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: detailKey(id) })
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("Product deleted", {
        description: `${name} has been removed.`,
      })
    },
    onError: () => {
      toast.error("Product could not be deleted", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}

export function useImportProducts() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: productsApi.importFile,
    onSuccess: (_result, file) => {
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("File received", {
        description: `The products in ${file.name} will show here once it has been read.`,
      })
    },
    onError: () => {
      toast.error("File could not be imported", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
