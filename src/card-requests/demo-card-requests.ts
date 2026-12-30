import type { CardRequest, CardRequestsApi } from "@/card-requests/types"
import { sendNotice } from "@/chat/demo-chat"
import { matchesSearch, paginate, wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"

// Sample data from the designs, used only by `pnpm dev`. The customer ids are
// the ones in demo-customers.ts.
const samples: CardRequest[] = [
  {
    id: "6",
    customerId: "1",
    customerName: "Ama Serwaa",
    phone: "+233 20 000 0101",
    cardType: "Credit card",
    monthlyIncome: 2400,
    employmentStatus: "Employed",
    platform: "WhatsApp",
    status: "Pending",
    rejectionReason: "",
    requestedAt: "2026-12-20",
  },
  {
    id: "5",
    customerId: "2",
    customerName: "Kwame Boadu",
    phone: "+233 20 000 0102",
    cardType: "Debit card",
    monthlyIncome: 2400,
    employmentStatus: "Self-employed",
    platform: "WhatsApp",
    status: "Approved",
    rejectionReason: "",
    requestedAt: "2026-12-18",
  },
  {
    id: "4",
    customerId: "3",
    customerName: "Efua Danso",
    phone: "+233 20 000 0103",
    cardType: "Prepaid card",
    monthlyIncome: 2400,
    employmentStatus: "Student",
    platform: "WhatsApp",
    status: "Rejected",
    rejectionReason: "Income details could not be confirmed",
    requestedAt: "2026-12-16",
  },
  {
    id: "3",
    customerId: "4",
    customerName: "Yaw Frimpong",
    phone: "+233 20 000 0104",
    cardType: "Virtual card",
    monthlyIncome: 2400,
    employmentStatus: "Employed",
    platform: "WhatsApp",
    status: "Delivered",
    rejectionReason: "",
    requestedAt: "2026-12-11",
  },
  {
    id: "2",
    customerId: "7",
    customerName: "Ngozi Bello",
    phone: "+234 800 000 0107",
    cardType: "Debit card",
    monthlyIncome: 2400,
    employmentStatus: "Retired",
    platform: "Web",
    status: "Pending",
    rejectionReason: "",
    requestedAt: "2026-12-09",
  },
  {
    id: "1",
    customerId: "1",
    customerName: "Ama Serwaa",
    phone: "+233 20 000 0101",
    cardType: "Debit card",
    monthlyIncome: 2400,
    employmentStatus: "Employed",
    platform: "WhatsApp",
    status: "Delivered",
    rejectionReason: "",
    requestedAt: "2026-01-05",
  },
]

export function createDemoApi(): CardRequestsApi {
  // New requests go to the front, so it stays newest first.
  let requests = samples
  let nextId = 7

  function find(id: string) {
    const request = requests.find((item) => item.id === id)
    if (!request) throw new NotFoundError()
    return request
  }

  function change(id: string, changes: Partial<CardRequest>) {
    const updated = { ...find(id), ...changes }
    requests = requests.map((item) => (item.id === id ? updated : item))
    return updated
  }

  return {
    async list({ search, cardType, status, ...params }) {
      await wait()
      const found = requests.filter(
        (item) =>
          matchesSearch(search, item.phone, [
            item.customerName,
            item.cardType,
            item.employmentStatus,
          ]) &&
          (!cardType || item.cardType === cardType) &&
          (!status || item.status === status)
      )
      return paginate(found, params)
    },
    async listForCustomer(customerId) {
      await wait()
      return requests.filter((item) => item.customerId === customerId)
    },
    async get(id) {
      await wait()
      return find(id)
    },
    async create(input) {
      await wait()
      const request: CardRequest = {
        ...input,
        id: String(nextId++),
        status: "Pending",
        rejectionReason: "",
        requestedAt: new Date().toISOString(),
      }
      requests = [request, ...requests]
      return request
    },
    async update(id, input) {
      await wait()
      return change(id, input)
    },
    async decide(id, decision) {
      await wait()
      const reason = decision.status === "Rejected" ? decision.reason : ""
      const request = change(id, {
        status: decision.status,
        rejectionReason: reason,
      })
      const card = request.cardType.toLowerCase()
      sendNotice(
        request.phone,
        decision.status === "Approved"
          ? `Good news! Your ${card} request is approved.`
          : `Your ${card} request was not approved.${reason && ` Reason: ${reason}`}`
      )
      return request
    },
  }
}
