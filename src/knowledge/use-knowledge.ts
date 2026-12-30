import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { knowledgeApi } from "@/knowledge/knowledge-api"
import type { KnowledgeItem, KnowledgeKind } from "@/knowledge/types"

const listKey = (kind: KnowledgeKind) => ["knowledge", kind]

/** What one item of a kind is called in messages. */
export const kindLabels: Record<KnowledgeKind, string> = {
  documents: "document",
  "web-pages": "web page",
}

export function useKnowledge(kind: KnowledgeKind) {
  return useQuery({
    queryKey: listKey(kind),
    queryFn: () => knowledgeApi.list(kind),
  })
}

/** Uploads files side by side. Resolves with the ids of any that failed. */
export function useUploadDocuments() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      files,
      onProgress,
    }: {
      files: { id: string; file: File }[]
      onProgress: (id: string, percent: number) => void
    }) => {
      const results = await Promise.allSettled(
        files.map(({ id, file }) =>
          knowledgeApi.uploadDocument(file, (percent) =>
            onProgress(id, percent)
          )
        )
      )
      return files
        .filter((_file, index) => results[index].status === "rejected")
        .map(({ id }) => id)
    },
    onSuccess: (failedIds) => {
      void queryClient.invalidateQueries({ queryKey: listKey("documents") })
      if (failedIds.length === 0) {
        toast.success("Files uploaded", {
          description: "Processing may take a few minutes.",
        })
      } else {
        toast.error("Some files could not be uploaded", {
          description: "They are still in the list. Try again.",
        })
      }
    },
  })
}

export function useAddWebPages() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: knowledgeApi.addWebPages,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: listKey("web-pages") })
      toast.success("Web pages added", {
        description: "Processing may take a few minutes.",
      })
    },
    onError: () => {
      toast.error("Web pages could not be added", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useDeleteKnowledge(kind: KnowledgeKind, item: KnowledgeItem) {
  const queryClient = useQueryClient()
  const label = kindLabels[kind]

  return useMutation({
    mutationFn: () => knowledgeApi.delete(kind, item.id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: listKey(kind) })
      toast.success(
        kind === "documents" ? "Document deleted" : "Web page deleted",
        {
          description: `${item.name} has been removed.`,
        }
      )
    },
    onError: () => {
      toast.error(`The ${label} could not be deleted`, {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
