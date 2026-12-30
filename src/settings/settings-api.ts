import { isDemo } from "@/lib/demo-mode"
import { notConnected } from "@/lib/not-connected"
import { createDemoApi } from "@/settings/demo-settings"
import type { SettingsApi } from "@/settings/types"

const refuse = notConnected("settings")

// TODO: replace with the real service. Until then production builds show
// "could not be loaded" instead of sample settings.
const unconnectedApi: SettingsApi = {
  get: refuse,
  savePreferences: refuse,
  resetPreferences: refuse,
  listHours: refuse,
  saveHours: refuse,
  deleteHours: refuse,
}

export const settingsApi: SettingsApi = isDemo
  ? createDemoApi()
  : unconnectedApi
