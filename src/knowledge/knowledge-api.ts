import { createDemoApi } from "@/knowledge/demo-knowledge"
import type { KnowledgeApi } from "@/knowledge/types"
import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"

const refuse = notConnected("knowledge base")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample documents.
const unconnectedApi: KnowledgeApi = {
  list: refuse,
  uploadDocument: refuse,
  addWebPages: refuse,
  delete: refuse,
}

export const knowledgeApi: KnowledgeApi = isDemo
  ? createDemoApi()
  : unconnectedApi
