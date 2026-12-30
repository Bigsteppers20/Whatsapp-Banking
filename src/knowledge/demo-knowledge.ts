import type {
  KnowledgeApi,
  KnowledgeItem,
  KnowledgeKind,
} from "@/knowledge/types"
import { wait } from "@/lib/demo"

// Sample data from the designs, used only by `pnpm dev`.
const createSamples = (): Record<KnowledgeKind, KnowledgeItem[]> => ({
  documents: [
    {
      id: "4",
      name: "Account opening guide.pdf",
      sizeBytes: 2_400_000,
      addedAt: "2026-12-20",
      status: "Ready",
    },
    {
      id: "3",
      name: "Loan products 2026.docx",
      sizeBytes: 860_000,
      addedAt: "2026-12-19",
      status: "Processing",
    },
    {
      id: "2",
      name: "Card fees and limits.xlsx",
      sizeBytes: 120_000,
      addedAt: "2026-12-18",
      status: "Ready",
    },
    {
      id: "1",
      name: "Branch services.pptx",
      sizeBytes: 5_100_000,
      addedAt: "2026-12-12",
      status: "Failed",
    },
  ],
  "web-pages": [
    {
      id: "2",
      name: "https://example.com/faqs",
      sizeBytes: null,
      addedAt: "2026-12-20",
      status: "Ready",
    },
    {
      id: "1",
      name: "https://example.com/loans",
      sizeBytes: null,
      addedAt: "2026-12-18",
      status: "Processing",
    },
  ],
})

export function createDemoApi(): KnowledgeApi {
  const items = createSamples()

  function add(kind: KnowledgeKind, name: string, sizeBytes: number | null) {
    items[kind] = [
      {
        id: crypto.randomUUID(),
        name,
        sizeBytes,
        addedAt: new Date().toISOString(),
        status: "Processing",
      },
      ...items[kind],
    ]
  }

  return {
    async list(kind) {
      await wait()
      return items[kind]
    },
    async uploadDocument(file, onProgress) {
      for (const percent of [20, 60, 100]) {
        await wait()
        onProgress(percent)
      }
      add("documents", file.name, file.size)
    },
    async addWebPages(urls) {
      await wait()
      for (const url of urls) add("web-pages", url, null)
    },
    async delete(kind, id) {
      await wait()
      items[kind] = items[kind].filter((item) => item.id !== id)
    },
  }
}
