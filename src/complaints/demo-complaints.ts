import type { Complaint, ComplaintsApi } from "@/complaints/types"
import { matchesSearch, paginate, wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"

// Sample data from the designs, used only by `pnpm dev`. The customer ids are
// the ones in demo-customers.ts.
const samples: Complaint[] = [
  {
    id: "1001",
    customerId: "1",
    customerName: "Ama Serwaa",
    phone: "+233 20 000 0101",
    description: "My ATM card is stuck in the machine.",
    severity: "High",
    status: "Open",
    createdAt: "2026-12-21T12:44",
    resolutionNotes: "",
    resolvedAt: null,
  },
  {
    id: "1002",
    customerId: "2",
    customerName: "Kwame Boadu",
    phone: "+233 20 000 0102",
    description: "Transfer was debited but not received.",
    severity: "High",
    status: "In progress",
    createdAt: "2026-12-20T09:15",
    resolutionNotes: "",
    resolvedAt: null,
  },
  {
    id: "1003",
    customerId: "3",
    customerName: "Efua Danso",
    phone: "+233 20 000 0103",
    description: "Mobile app logs me out often.",
    severity: "Medium",
    status: "In progress",
    createdAt: "2026-12-18T16:02",
    resolutionNotes: "",
    resolvedAt: null,
  },
  {
    id: "1004",
    customerId: "7",
    customerName: "Ngozi Bello",
    phone: "+234 800 000 0107",
    description: "Statement shows an unknown fee.",
    severity: "Medium",
    status: "Resolved",
    createdAt: "2026-12-15T11:30",
    resolutionNotes: "Fee explained to the customer and refunded.",
    resolvedAt: "2026-12-16T10:05",
  },
  {
    id: "1005",
    customerId: "9",
    customerName: "Tunde Adeyemi",
    phone: "+234 800 000 0109",
    description: "Branch phone line is not answered.",
    severity: "Low",
    status: "Resolved",
    createdAt: "2026-12-11T08:20",
    resolutionNotes: "Branch phone line repaired.",
    resolvedAt: "2026-12-12T09:00",
  },
  {
    id: "0987",
    customerId: "1",
    customerName: "Ama Serwaa",
    phone: "+233 20 000 0101",
    description: "I was charged twice for one transfer.",
    severity: "Medium",
    status: "Resolved",
    createdAt: "2026-11-02T09:10",
    resolutionNotes: "Second charge refunded.",
    resolvedAt: "2026-11-03T14:30",
  },
]

export function createDemoApi(): ComplaintsApi {
  let complaints = samples
  let nextId = 1006

  function find(id: string) {
    const complaint = complaints.find((item) => item.id === id)
    if (!complaint) throw new NotFoundError()
    return complaint
  }

  return {
    async list({ search, severity, status, ...params }) {
      await wait()
      const found = complaints
        .filter(
          (item) =>
            matchesSearch(search, item.phone, [
              item.customerName,
              item.description,
              item.id,
            ]) &&
            (!severity || item.severity === severity) &&
            (!status || item.status === status)
        )
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
      return paginate(found, params)
    },
    async listForCustomer(customerId) {
      await wait()
      return complaints.filter((item) => item.customerId === customerId)
    },
    async get(id) {
      await wait()
      return find(id)
    },
    async create(input) {
      await wait()
      const complaint: Complaint = {
        ...input,
        id: String(nextId++),
        status: "Open",
        createdAt: new Date().toISOString(),
        resolutionNotes: "",
        resolvedAt: null,
      }
      complaints = [complaint, ...complaints]
      return complaint
    },
    async update(id, changes) {
      await wait()
      const current = find(id)
      const updated: Complaint = {
        ...current,
        ...changes,
        resolvedAt:
          changes.status === "Resolved"
            ? (current.resolvedAt ?? new Date().toISOString())
            : null,
      }
      complaints = complaints.map((item) => (item.id === id ? updated : item))
      return updated
    },
    async delete(id) {
      await wait()
      complaints = complaints.filter((item) => item !== find(id))
    },
  }
}
