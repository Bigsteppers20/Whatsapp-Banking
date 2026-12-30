import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { branchesApi } from "@/branches/branches-api"
import type { Branch, BranchChanges, BranchListParams } from "@/branches/types"

const LIST = ["branches", "list"]
const detailKey = (id: string) => ["branches", "detail", id]

export function useBranchList(params: BranchListParams) {
  return useQuery({
    queryKey: [...LIST, params],
    queryFn: () => branchesApi.list(params),
    placeholderData: keepPreviousData,
  })
}

export function useBranch(id: string) {
  return useQuery({
    queryKey: detailKey(id),
    queryFn: () => branchesApi.get(id),
  })
}

export function useCreateBranch() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: branchesApi.create,
    onSuccess: ({ name }) => {
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("Branch created", {
        description: `${name} is now in your branch list.`,
      })
    },
    onError: () => {
      toast.error("Branch could not be created", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useUpdateBranch(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (changes: BranchChanges) => branchesApi.update(id, changes),
    onSuccess: (updated) => {
      queryClient.setQueryData(detailKey(id), updated)
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("Changes saved", {
        description: `${updated.name} has been updated.`,
      })
    },
    onError: () => {
      toast.error("Branch could not be updated", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useDeleteBranch({ id, name }: Branch) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => branchesApi.delete(id),
    onSuccess: () => {
      queryClient.removeQueries({ queryKey: detailKey(id) })
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("Branch deleted", {
        description: `${name} has been removed.`,
      })
    },
    onError: () => {
      toast.error("Branch could not be deleted", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}

export function useImportBranches() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: branchesApi.importFile,
    onSuccess: (_result, file) => {
      void queryClient.invalidateQueries({ queryKey: LIST })
      toast.success("File received", {
        description: `The branches in ${file.name} will show here once it has been read.`,
      })
    },
    onError: () => {
      toast.error("File could not be imported", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
