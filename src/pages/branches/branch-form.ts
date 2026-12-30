import type { BranchChanges } from "@/branches/types"
import { getText, isEmail, type FieldErrors } from "@/lib/form"
import { formatPhone, isPhoneNumber } from "@/lib/phone"

/** In the order they are on the page, so focus goes to the first error. */
type BranchField =
  | "name"
  | "services"
  | "address"
  | "city"
  | "latitude"
  | "longitude"
  | "email"
  | "phone"

export type BranchErrors = FieldErrors<BranchField>

function isCoordinate(text: string, limit: number) {
  return /^-?\d+(\.\d+)?$/.test(text) && Math.abs(Number(text)) <= limit
}

/** Reads and checks the fields that creating and editing have in common. */
export function readBranch(data: FormData): {
  details: BranchChanges
  errors: BranchErrors
} {
  const name = getText(data, "name")
  const services = getText(data, "services")
    .split(",")
    .map((service) => service.trim())
    .filter(Boolean)
  const address = getText(data, "address")
  const city = getText(data, "city")
  const latitude = getText(data, "latitude")
  const longitude = getText(data, "longitude")
  const email = getText(data, "email")
  const phone = getText(data, "phone")

  return {
    details: {
      name,
      services: [...new Set(services)],
      address,
      city,
      latitude: Number(latitude),
      longitude: Number(longitude),
      email,
      phone: formatPhone(getText(data, "phone-code"), phone),
      isActive: data.has("isActive"),
    },
    errors: {
      name: name ? undefined : "Enter a branch name",
      services: services.length > 0 ? undefined : "Enter at least one service",
      address: address ? undefined : "Enter an address",
      city: city ? undefined : "Enter a city",
      latitude: isCoordinate(latitude, 90)
        ? undefined
        : "Enter a number from -90 to 90",
      longitude: isCoordinate(longitude, 180)
        ? undefined
        : "Enter a number from -180 to 180",
      email: isEmail(email)
        ? undefined
        : email
          ? "Enter a full email address, like name@example.com"
          : "Enter an email address",
      phone: isPhoneNumber(phone)
        ? undefined
        : phone
          ? "Enter a full phone number, like 20 000 0000"
          : "Enter a phone number",
    },
  }
}
