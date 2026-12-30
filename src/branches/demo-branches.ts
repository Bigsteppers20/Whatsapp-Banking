import type { Branch, BranchesApi } from "@/branches/types"
import { matchesSearch, paginate, wait } from "@/lib/demo"
import { NotFoundError } from "@/lib/errors"
import { weekdays } from "@/lib/working-hours"

// Sample data from the designs, used only by `pnpm dev`.
const createSamples = (): Branch[] => {
  const shared = {
    services: ["Loans", "Deposits", "Mobile banking", "Education plan"],
    hours: weekdays.map((day) => ({
      day,
      isOpen: day !== "Sunday",
      opensAt: "09:00",
      closesAt: day === "Saturday" ? "13:00" : "17:00",
    })),
  }

  return [
    {
      ...shared,
      id: "1",
      name: "Accra Main",
      address: "14 Harbour Road",
      city: "Accra",
      latitude: 5.55,
      longitude: -0.2,
      email: "accra.main@example.com",
      phone: "+233 30 000 0201",
      isActive: true,
    },
    {
      ...shared,
      id: "2",
      name: "Kumasi Central",
      address: "2 Market Street",
      city: "Kumasi",
      latitude: 6.69,
      longitude: -1.62,
      email: "kumasi.central@example.com",
      phone: "+233 32 000 0202",
      isActive: true,
    },
    {
      ...shared,
      id: "3",
      name: "Takoradi Harbour",
      address: "8 Dock Road",
      city: "Takoradi",
      latitude: 4.89,
      longitude: -1.75,
      email: "takoradi.harbour@example.com",
      phone: "+233 31 000 0203",
      isActive: true,
    },
    {
      ...shared,
      id: "4",
      name: "Tamale North",
      address: "5 Station Road",
      city: "Tamale",
      latitude: 9.4,
      longitude: -0.84,
      email: "tamale.north@example.com",
      phone: "+233 37 000 0204",
      isActive: false,
    },
  ]
}

export function createDemoApi(): BranchesApi {
  let branches = createSamples()
  let nextId = 5

  function find(id: string) {
    const branch = branches.find((item) => item.id === id)
    if (!branch) throw new NotFoundError()
    return branch
  }

  return {
    async list({ search, status, ...params }) {
      await wait()
      const found = branches.filter(
        (item) =>
          matchesSearch(search, item.phone, [
            item.name,
            item.city,
            item.address,
          ]) &&
          (!status || item.isActive === (status === "active"))
      )
      return paginate(found, params)
    },
    async get(id) {
      await wait()
      return find(id)
    },
    async create(input) {
      await wait()
      const branch: Branch = { ...input, id: String(nextId++) }
      branches = [...branches, branch]
      return branch
    },
    async update(id, changes) {
      await wait()
      const updated: Branch = { ...find(id), ...changes }
      branches = branches.map((item) => (item.id === id ? updated : item))
      return updated
    },
    async delete(id) {
      await wait()
      const deleted = find(id)
      branches = branches.filter((item) => item !== deleted)
    },
    async importFile() {
      // The demo takes the file but does not read it.
      await wait()
    },
  }
}
