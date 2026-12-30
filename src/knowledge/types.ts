import type { Status } from "@/components/shared/status-tone"

export const knowledgeKinds = ["documents", "web-pages"] as const
export type KnowledgeKind = (typeof knowledgeKinds)[number]

/** A document or web page that the assistant answers from. */
export type KnowledgeItem = {
  id: string
  /** A file name or a web address. */
  name: string
  /** Null for web pages. */
  sizeBytes: number | null
  addedAt: string
  /** The assistant can only use it once it is ready. */
  status: Status<"Ready" | "Processing" | "Failed">
}

export const documentTypes = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".ppt",
  ".pptx",
  ".txt",
]
export const MAX_DOCUMENT_BYTES = 20_000_000

export interface KnowledgeApi {
  /** Newest first. */
  list(kind: KnowledgeKind): Promise<KnowledgeItem[]>
  /** Calls `onProgress` with a percentage as the file goes up. */
  uploadDocument(
    file: File,
    onProgress: (percent: number) => void
  ): Promise<void>
  addWebPages(urls: string[]): Promise<void>
  delete(kind: KnowledgeKind, id: string): Promise<void>
}
