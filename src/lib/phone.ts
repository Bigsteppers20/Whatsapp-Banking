export const countryCodes = [
  { code: "+233", country: "Ghana" },
  { code: "+234", country: "Nigeria" },
  { code: "+254", country: "Kenya" },
  { code: "+251", country: "Ethiopia" },
  { code: "+255", country: "Tanzania" },
]

/** Accepts 7 to 12 digits, however they are spaced. */
export function isPhoneNumber(number: string) {
  return /^[\d\s()-]+$/.test(number) && /^\d{7,12}$/.test(toDigits(number))
}

/** "+233 20 000 0101". Drops the leading 0 used when dialling locally. */
export function formatPhone(code: string, number: string) {
  const digits = toDigits(number)
  const groups = [digits.slice(0, -7), digits.slice(-7, -4), digits.slice(-4)]
  return [code, ...groups].filter(Boolean).join(" ")
}

/** The opposite of `formatPhone`, for editing a saved number. */
export function splitPhone(phone: string) {
  const known = countryCodes.find(({ code }) => phone.startsWith(code))
  return {
    code: (known ?? countryCodes[0]).code,
    number: phone.slice(known?.code.length ?? 0).trim(),
  }
}

function toDigits(number: string) {
  return number.replace(/\D/g, "").replace(/^0/, "")
}
