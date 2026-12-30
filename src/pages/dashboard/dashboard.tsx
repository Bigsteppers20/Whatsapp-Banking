import type { ReactNode } from "react"
import { cn } from "cn"
import { format, isValid, parse, startOfMonth } from "date-fns"
import {
  ChartNoAxesColumnIcon,
  FrownIcon,
  HeartPulseIcon,
  LanguagesIcon,
  MessageCircleIcon,
  MessagesSquareIcon,
  SmileIcon,
  type LucideIcon,
} from "lucide-react"
import { useSearchParams } from "react-router"

import { PortalPage } from "@/components/layout/portal-page"
import { KpiCard } from "@/components/shared/kpi-card"
import { SectionHeader } from "@/components/shared/section-header"
import { EmptyState, Loadable, PageSkeleton } from "@/components/shared/states"
import { Card, CardContent } from "@/components/ui/card"
import type { MonthSummary } from "@/dashboard/types"
import { useMonthSummary } from "@/dashboard/use-dashboard"
import { BarList, SentimentChart } from "@/pages/dashboard/charts"
import { MonthPicker } from "@/pages/dashboard/month-picker"

const MONTH_FORMAT = "yyyy-MM"

/** The month in the address, or this month if there is none to show. */
function readMonth(text: string | null) {
  const thisMonth = startOfMonth(new Date())
  const month = parse(text ?? "", MONTH_FORMAT, thisMonth)
  return isValid(month) && month <= thisMonth ? month : thisMonth
}

function ChartCard({
  icon,
  title,
  className,
  children,
}: {
  icon: LucideIcon
  title: string
  className?: string
  children: ReactNode
}) {
  return (
    <Card className={className}>
      <SectionHeader icon={icon} title={title} />
      <CardContent className="flex-1">{children}</CardContent>
    </Card>
  )
}

function Summary({ summary }: { summary: MonthSummary }) {
  const { sessions, messages, sentiment, categories, languages } = summary

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={MessageCircleIcon}
          label="Number of chat sessions"
          value={sessions}
          description="Unique chat sessions with customers"
          to="/chat"
        />
        <KpiCard
          icon={MessagesSquareIcon}
          label="Total messages"
          value={messages}
          description="Total messages exchanged"
          to="/chat"
        />
        <KpiCard
          icon={SmileIcon}
          label="Positive sentiment"
          value={sentiment.positive}
          description="Messages with positive sentiment"
        />
        <KpiCard
          icon={FrownIcon}
          label="Negative sentiment"
          value={sentiment.negative}
          description="Messages with negative sentiment"
        />
      </div>
      <div className="grid gap-4 lg:grid-cols-[3fr_2fr]">
        <ChartCard
          icon={ChartNoAxesColumnIcon}
          title="Customer engagement by category"
          className="lg:row-span-2"
        >
          <BarList
            max={Math.max(...categories.map((item) => item.sessions))}
            bars={categories.map((item) => ({
              name: item.name,
              value: item.sessions,
              label: item.sessions.toLocaleString("en"),
            }))}
          />
        </ChartCard>
        <ChartCard icon={HeartPulseIcon} title="Sentiment analysis">
          <SentimentChart sentiment={sentiment} />
        </ChartCard>
        <ChartCard icon={LanguagesIcon} title="Language distribution">
          <BarList
            max={100}
            bars={languages.map(({ name, percent }) => ({
              name,
              value: percent,
              label: `${percent}%`,
            }))}
          />
        </ChartCard>
      </div>
    </div>
  )
}

/** The month shown is in the address: `?month=2026-12`. */
export function DashboardPage() {
  const [params, setParams] = useSearchParams()
  const month = readMonth(params.get("month"))
  const query = useMonthSummary(format(month, MONTH_FORMAT))

  return (
    <PortalPage eyebrow="Operate" title="Dashboard">
      <div className="flex flex-col gap-4">
        <MonthPicker
          value={month}
          onChange={(next) =>
            setParams({ month: format(next, MONTH_FORMAT) }, { replace: true })
          }
        />
        <Loadable
          query={query}
          skeleton={<PageSkeleton />}
          errorTitle="Dashboard could not be loaded"
        >
          {(summary) => (
            <div
              aria-busy={query.isPlaceholderData}
              className={cn(
                "transition-opacity",
                query.isPlaceholderData && "opacity-60"
              )}
            >
              {summary ? (
                <Summary summary={summary} />
              ) : (
                <Card className="py-0">
                  <EmptyState
                    isAwaiting
                    icon={MessageCircleIcon}
                    title="No activity this month"
                    description="Chat sessions, messages and sentiment will show here once customers start chatting."
                  />
                </Card>
              )}
            </div>
          )}
        </Loadable>
      </div>
    </PortalPage>
  )
}
