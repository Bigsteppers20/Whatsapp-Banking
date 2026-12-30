import type { StatusWord } from "@/components/shared/status-tone"
import type { Platform } from "@/customers/types"
import type { Page, PageParams } from "@/lib/paging"

export const appointmentTypes = [
  "Account opening",
  "Loan consultation",
  "Investment advisory",
  "Credit card",
  "General inquiry",
] as const
export type AppointmentType = (typeof appointmentTypes)[number]

export const appointmentStatuses = [
  "Scheduled",
  "Completed",
  "Cancelled",
  "Rescheduled",
  "No show",
] as const satisfies StatusWord[]
export type AppointmentStatus = (typeof appointmentStatuses)[number]

export type Appointment = {
  id: string
  /** Null when the person who booked is not a customer. */
  customerId: string | null
  customerName: string | null
  phone: string
  startsAt: string
  type: AppointmentType
  status: AppointmentStatus
  /** Where it was booked. Null when your team booked it here. */
  platform: Platform | null
  /** Empty when it was booked in chat without one. */
  purpose: string
  notes: string
}

/** Whether it is still going ahead, so it can be cancelled. */
export function isUpcoming({ status }: Appointment) {
  return status === "Scheduled" || status === "Rescheduled"
}

export type AppointmentListParams = PageParams & {
  search: string
  type: AppointmentType | null
  status: AppointmentStatus | null
}

export type NewAppointment = Omit<Appointment, "id" | "status" | "platform">

export interface AppointmentsApi {
  /** Latest date first. */
  list(params: AppointmentListParams): Promise<Page<Appointment>>
  /** Latest date first. */
  listForCustomer(customerId: string): Promise<Appointment[]>
  create(appointment: NewAppointment): Promise<Appointment>
  cancel(id: string): Promise<Appointment>
  delete(id: string): Promise<void>
}
