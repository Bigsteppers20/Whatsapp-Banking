import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import type { Weekday } from "@/lib/working-hours"
import { settingsApi } from "@/settings/settings-api"
import type { Preferences, Settings } from "@/settings/types"

const SETTINGS = ["settings", "general"]
const HOURS = ["settings", "working-hours"]

export function useSettings() {
  return useQuery({ queryKey: SETTINGS, queryFn: settingsApi.get })
}

function useStorePreferences() {
  const queryClient = useQueryClient()
  return (preferences: Preferences) =>
    queryClient.setQueryData<Settings>(
      SETTINGS,
      (settings) => settings && { ...settings, preferences }
    )
}

export function useSavePreferences() {
  const store = useStorePreferences()

  return useMutation({
    mutationFn: settingsApi.savePreferences,
    onSuccess: (saved) => {
      store(saved)
      toast.success("Settings saved", {
        description: "Your changes are now in use.",
      })
    },
    onError: () => {
      toast.error("Settings could not be saved", {
        description: "What you chose is still here. Try again.",
      })
    },
  })
}

export function useResetPreferences() {
  const store = useStorePreferences()

  return useMutation({
    mutationFn: settingsApi.resetPreferences,
    onSuccess: (defaults) => {
      store(defaults)
      toast.success("Settings reset", {
        description:
          "Language, currency and time zone are back to their defaults.",
      })
    },
    onError: () => {
      toast.error("Settings could not be reset", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}

export function useWorkingHours() {
  return useQuery({ queryKey: HOURS, queryFn: settingsApi.listHours })
}

export function useSaveHours() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: settingsApi.saveHours,
    onSuccess: (_result, days) => {
      void queryClient.invalidateQueries({ queryKey: HOURS })
      toast.success("Working hours saved", {
        description:
          days.length === 1
            ? `The hours for ${days[0].day} have been updated.`
            : "The hours for the week have been updated.",
      })
    },
    onError: () => {
      toast.error("Working hours could not be saved", {
        description: "What you entered is still here. Try again.",
      })
    },
  })
}

export function useDeleteHours(day: Weekday) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => settingsApi.deleteHours(day),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: HOURS })
      toast.success("Working hours deleted", {
        description: `The hours for ${day} have been removed.`,
      })
    },
    onError: () => {
      toast.error("Working hours could not be deleted", {
        description: "Nothing has changed. Try again.",
      })
    },
  })
}
