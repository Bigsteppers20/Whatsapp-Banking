import { useState, type ReactNode } from "react"
import { GlobeIcon } from "lucide-react"

import { useAuth } from "@/auth/auth-context"
import { languages, useLanguage } from "@/components/layout/language-context"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { PersonAvatar } from "@/components/shared/person-avatar"
import { SectionHeader } from "@/components/shared/section-header"
import { Loadable, PageSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { SubmitButton } from "@/components/shared/submit-button"
import { H4 } from "@/components/typography"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { formatDateTime } from "@/lib/format"
import { currencies, timeZones, type Settings } from "@/settings/types"
import {
  useResetPreferences,
  useSavePreferences,
  useSettings,
} from "@/settings/use-settings"

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="max-w-full font-medium break-words">{children}</dd>
    </div>
  )
}

function AccountCard({ account }: Pick<Settings, "account">) {
  const { user } = useAuth()
  if (!user) return null

  return (
    <Card>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-4">
          <PersonAvatar name={user.name} className="size-12" />
          <div className="min-w-0">
            <H4>{user.name}</H4>
            <p className="break-words text-muted-foreground">{user.email}</p>
          </div>
          <StatusBadge tone="brand">{user.role}</StatusBadge>
        </div>
        <dl className="grid gap-4 border-t pt-6 sm:grid-cols-2 xl:grid-cols-4">
          <Fact label="Account status">
            <StatusBadge tone={statusTone[account.status]}>
              {account.status}
            </StatusBadge>
          </Fact>
          <Fact label="Last login">{formatDateTime(account.lastLoginAt)}</Fact>
          <Fact label="Account created">
            {formatDateTime(account.createdAt)}
          </Fact>
          <Fact label="User ID">
            <span className="font-mono text-xs">{account.id}</span>
          </Fact>
        </dl>
      </CardContent>
    </Card>
  )
}

function PreferenceRow<T extends string>({
  id,
  label,
  description,
  options,
  value,
  onChange,
}: {
  id: string
  label: string
  description: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t py-4 last:pb-0">
      <div>
        <label htmlFor={id} className="font-medium">
          {label}
        </label>
        <p id={`${id}-description`} className="text-muted-foreground">
          {description}
        </p>
      </div>
      <Select
        id={id}
        value={value}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger className="w-40" aria-describedby={`${id}-description`}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false} align="end">
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}

function Preferences({ preferences }: Pick<Settings, "preferences">) {
  // The toolbar can change the language too, so that one starts as it is now.
  const { language, setLanguage } = useLanguage()
  const [draft, setDraft] = useState({ ...preferences, language })
  const save = useSavePreferences()
  const { mutateAsync: reset } = useResetPreferences()

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (save.isPending) return
        save.mutate(draft, {
          onSuccess: (saved) => setLanguage(saved.language),
        })
      }}
    >
      <Card>
        <SectionHeader icon={GlobeIcon} title="Localization" />
        <CardContent>
          <PreferenceRow
            id="language"
            label="Language"
            description="Select your preferred language"
            options={languages}
            value={draft.language}
            onChange={(next) => setDraft({ ...draft, language: next })}
          />
          <PreferenceRow
            id="currency"
            label="Currency"
            description="Select your preferred currency"
            options={currencies}
            value={draft.currency}
            onChange={(currency) => setDraft({ ...draft, currency })}
          />
          <PreferenceRow
            id="timeZone"
            label="Time zone"
            description="Set your local time zone"
            options={timeZones}
            value={draft.timeZone}
            onChange={(timeZone) => setDraft({ ...draft, timeZone })}
          />
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <ConfirmDialog
          trigger={<Button variant="outline">Reset settings</Button>}
          title="Reset settings?"
          description="Language, currency and time zone will go back to their defaults."
          action="Reset settings"
          pendingAction="Resetting"
          onConfirm={async () => {
            const defaults = await reset()
            setDraft(defaults)
            setLanguage(defaults.language)
          }}
        />
        <SubmitButton pending={save.isPending} pendingLabel="Saving">
          Save changes
        </SubmitButton>
      </div>
    </form>
  )
}

export function GeneralTab() {
  return (
    <Loadable
      query={useSettings()}
      skeleton={<PageSkeleton />}
      errorTitle="Settings could not be loaded"
    >
      {({ account, preferences }) => (
        <div className="flex flex-col gap-4">
          <AccountCard account={account} />
          <Preferences preferences={preferences} />
        </div>
      )}
    </Loadable>
  )
}
