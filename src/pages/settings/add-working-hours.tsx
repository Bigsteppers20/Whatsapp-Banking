import { useState, type FormEvent } from "react"
import { Link, useNavigate } from "react-router"
import { CalendarDaysIcon, ClockIcon, LightbulbIcon } from "lucide-react"

import { PortalPage } from "@/components/layout/portal-page"
import { SectionHeader } from "@/components/shared/section-header"
import { Loadable, PageSkeleton } from "@/components/shared/states"
import { SubmitButton } from "@/components/shared/submit-button"
import { TimeRangeFields } from "@/components/shared/time-range-fields"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import {
  getTimeRangeError,
  weekdays,
  type TimeRange,
  type Weekday,
} from "@/lib/working-hours"
import type { WorkingDay } from "@/settings/types"
import { useSaveHours, useWorkingHours } from "@/settings/use-settings"

const HOURS_PATH = "/settings/working-hours"
const businessHours: TimeRange = { opensAt: "09:00", closesAt: "17:00" }

const isWeekend = (day: Weekday) => day === "Saturday" || day === "Sunday"

const getDayError = (hours: WorkingDay) =>
  hours.isOpen ? getTimeRangeError(hours) : undefined

/** Days that already have hours keep them, so saving does not undo them. */
function createWeek(saved: WorkingDay[]) {
  return weekdays.map(
    (day): WorkingDay =>
      saved.find((hours) => hours.day === day) ?? {
        ...businessHours,
        day,
        isOpen: !isWeekend(day),
        closureReason: "",
      }
  )
}

function DayRow({
  hours,
  error,
  onChange,
}: {
  hours: WorkingDay
  error?: string
  onChange: (changes: Partial<WorkingDay>) => void
}) {
  const { day, isOpen } = hours

  return (
    <li className="grid items-center gap-x-6 gap-y-3 border-t py-4 sm:min-h-17 sm:grid-cols-[6rem_6rem_1fr]">
      <span className="font-medium">{day}</span>
      <div className="flex items-center gap-2">
        <Switch
          aria-label={`${day} is open`}
          checked={isOpen}
          onCheckedChange={(next) => onChange({ isOpen: next })}
        />
        <span aria-hidden className="text-muted-foreground">
          {isOpen ? "Open" : "Closed"}
        </span>
      </div>
      {isOpen ? (
        <TimeRangeFields
          id={day}
          label={day}
          value={hours}
          onChange={onChange}
          error={error}
        />
      ) : (
        <Input
          aria-label={`${day} closure reason`}
          placeholder="Why closed on this day?"
          autoComplete="off"
          className="max-w-sm"
          value={hours.closureReason}
          onChange={(event) => onChange({ closureReason: event.target.value })}
        />
      )}
    </li>
  )
}

function WeekForm({ saved }: { saved: WorkingDay[] }) {
  const navigate = useNavigate()
  const mutation = useSaveHours()
  const [week, setWeek] = useState(() => createWeek(saved))
  const [shared, setShared] = useState(businessHours)
  const [sharedError, setSharedError] = useState<string>()
  const [showErrors, setShowErrors] = useState(false)

  function applyShared() {
    const error = getTimeRangeError(shared)
    setSharedError(error)
    if (error) return
    setWeek(
      week.map((hours) =>
        isWeekend(hours.day) ? hours : { ...hours, ...shared, isOpen: true }
      )
    )
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (mutation.isPending) return

    const wrong = week.find(getDayError)
    if (wrong) {
      setShowErrors(true)
      document.getElementById(wrong.day)?.focus()
      return
    }
    mutation.mutate(
      week.map((hours) => ({
        ...hours,
        closureReason: hours.isOpen ? "" : hours.closureReason.trim(),
      })),
      { onSuccess: () => void navigate(HOURS_PATH, { replace: true }) }
    )
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 text-sm"
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <SectionHeader
            icon={ClockIcon}
            title="Apply business hours (Mon–Fri)"
          />
          <CardContent className="flex flex-wrap items-start gap-2">
            <TimeRangeFields
              id="business-hours"
              label="Business hours"
              value={shared}
              onChange={setShared}
              error={sharedError}
            />
            <Button variant="outline" onClick={applyShared}>
              Apply
            </Button>
          </CardContent>
        </Card>
        <Card>
          <SectionHeader icon={LightbulbIcon} title="Need help?" />
          <CardContent className="text-muted-foreground">
            Configure your business hours to let customers know when they can
            expect responses.
          </CardContent>
        </Card>
      </div>
      <Card>
        <SectionHeader icon={CalendarDaysIcon} title="Weekly schedule" />
        <CardContent>
          <ul>
            {week.map((hours) => (
              <DayRow
                key={hours.day}
                hours={hours}
                error={showErrors ? getDayError(hours) : undefined}
                onChange={(changes) =>
                  setWeek(
                    week.map((item) =>
                      item.day === hours.day ? { ...item, ...changes } : item
                    )
                  )
                }
              />
            ))}
          </ul>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Link
          to={HOURS_PATH}
          className={buttonVariants({ variant: "outline" })}
        >
          Cancel
        </Link>
        <SubmitButton pending={mutation.isPending} pendingLabel="Saving">
          Save all hours
        </SubmitButton>
      </div>
    </form>
  )
}

export function AddWorkingHoursPage() {
  return (
    <PortalPage
      title="Add working hours"
      parents={[
        { label: "Settings", to: "/settings" },
        { label: "Working hours", to: HOURS_PATH },
      ]}
    >
      <Loadable
        query={useWorkingHours()}
        skeleton={<PageSkeleton />}
        errorTitle="Working hours could not be loaded"
      >
        {(saved) => <WeekForm saved={saved} />}
      </Loadable>
    </PortalPage>
  )
}
