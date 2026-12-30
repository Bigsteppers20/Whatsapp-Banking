import type { Appointment, AppointmentsApi } from "@/appointments/types"
import { matchesSearch, paginate, wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"
import { formatDate } from "@/lib/format"

// Sample data from the designs, used only by `pnpm dev`. The customer ids are
// the ones in demo-customers.ts.
const samples: Appointment[] = [
  {
    id: "6",
    customerId: "1",
    customerName: "Ama Serwaa",
    phone: "+233 20 000 0101",
    startsAt: "2027-01-04T11:00",
    type: "Investment advisory",
    status: "Scheduled",
    platform: "WhatsApp",
    purpose: "Retirement plan",
    notes: "",
  },
  {
    id: "5",
    customerId: "2",
    customerName: "Kwame Boadu",
    phone: "+233 20 000 0102",
    startsAt: "2026-12-29T14:00",
    type: "Loan consultation",
    status: "Rescheduled",
    platform: "WhatsApp",
    purpose: "Business loan",
    notes: "",
  },
  {
    id: "4",
    customerId: "3",
    customerName: "Efua Danso",
    phone: "+233 20 000 0103",
    startsAt: "2026-12-21T10:15",
    type: "Account opening",
    status: "Completed",
    platform: "Facebook",
    purpose: "New account",
    notes: "",
  },
  {
    id: "3",
    customerId: "6",
    customerName: "Chidi Okafor",
    phone: "+234 800 000 0106",
    startsAt: "2026-12-19T09:30",
    type: "Credit card",
    status: "Cancelled",
    platform: "Instagram",
    purpose: "",
    notes: "",
  },
  {
    id: "2",
    customerId: "5",
    customerName: "Abena Ofori",
    phone: "+233 20 000 0105",
    startsAt: "2026-12-18T15:45",
    type: "General inquiry",
    status: "No show",
    platform: "Web",
    purpose: "",
    notes: "",
  },
  {
    id: "1",
    customerId: "1",
    customerName: "Ama Serwaa",
    phone: "+233 20 000 0101",
    startsAt: "2026-11-12T10:00",
    type: "Account opening",
    status: "Completed",
    platform: "Web",
    purpose: "Savings account",
    notes: "",
  },
]

export function createDemoApi(): AppointmentsApi {
  let appointments = samples
  let nextId = 7

  const latestFirst = () =>
    appointments.toSorted(
      (a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt)
    )

  function find(id: string) {
    const appointment = appointments.find((item) => item.id === id)
    if (!appointment) throw new NotFoundError()
    return appointment
  }

  return {
    async list({ search, type, status, ...params }) {
      await wait()
      const found = latestFirst().filter(
        (item) =>
          matchesSearch(search, item.phone, [
            item.customerName,
            item.type,
            item.purpose,
            formatDate(item.startsAt),
          ]) &&
          (!type || item.type === type) &&
          (!status || item.status === status)
      )
      return paginate(found, params)
    },
    async listForCustomer(customerId) {
      await wait()
      return latestFirst().filter((item) => item.customerId === customerId)
    },
    async create(input) {
      await wait()
      const appointment: Appointment = {
        ...input,
        id: String(nextId++),
        status: "Scheduled",
        platform: null,
      }
      appointments = [appointment, ...appointments]
      return appointment
    },
    async cancel(id) {
      await wait()
      const cancelled: Appointment = { ...find(id), status: "Cancelled" }
      appointments = appointments.map((item) =>
        item.id === id ? cancelled : item
      )
      return cancelled
    },
    async delete(id) {
      await wait()
      const deleted = find(id)
      appointments = appointments.filter((item) => item !== deleted)
    },
  }
}
