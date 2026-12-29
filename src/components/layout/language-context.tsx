import { createContext, use, useState, type ReactNode } from "react"

export const languages = ["English", "French", "Portuguese"] as const
export type Language = (typeof languages)[number]

const LanguageContext = createContext<{
  language: Language
  setLanguage: (language: Language) => void
} | null>(null)

// Holds the choice only. Nothing is translated yet.
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("English")
  return (
    <LanguageContext value={{ language, setLanguage }}>
      {children}
    </LanguageContext>
  )
}

export function useLanguage() {
  const context = use(LanguageContext)
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider")
  }
  return context
}
