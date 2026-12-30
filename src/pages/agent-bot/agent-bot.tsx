import type { ReactNode } from "react"
import {
  BotOffIcon,
  MessageCircleIcon,
  PencilIcon,
  WrenchIcon,
} from "lucide-react"
import { Link } from "react-router"

import { agentTools, type AgentBot } from "@/agent-bot/types"
import { useAgentBot } from "@/agent-bot/use-agent-bot"
import { PortalPage } from "@/components/layout/portal-page"
import { SectionHeader } from "@/components/shared/section-header"
import { EmptyState, Loadable, PageSkeleton } from "@/components/shared/states"
import { H3 } from "@/components/typography"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatDate } from "@/lib/format"
import { AgentBotAvatar } from "@/pages/agent-bot/agent-bot-avatar"

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{children}</dd>
    </div>
  )
}

function AgentBotDetails({ agentBot }: { agentBot: AgentBot }) {
  const tools = agentTools.filter(({ id }) =>
    agentBot.enabledTools.includes(id)
  )

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <AgentBotAvatar agentBot={agentBot} className="size-12" />
              <div className="min-w-0">
                <H3>{agentBot.name}</H3>
                <p className="font-mono text-xs break-all text-muted-foreground">
                  ID: {agentBot.id}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/agent-bot/test"
                className={buttonVariants({ variant: "outline" })}
              >
                <MessageCircleIcon aria-hidden />
                Test chat
              </Link>
              <Link to="/agent-bot/edit" className={buttonVariants()}>
                <PencilIcon aria-hidden />
                Edit agent bot
              </Link>
            </div>
          </div>
          <dl className="grid gap-4 border-t pt-6 sm:grid-cols-2 xl:grid-cols-4">
            <Fact label="Bank">{agentBot.bankName}</Fact>
            <Fact label="LLM model">{agentBot.model}</Fact>
            <Fact label="Created">{formatDate(agentBot.createdAt)}</Fact>
            <Fact label="Branch">{agentBot.branch || "–"}</Fact>
          </dl>
        </CardContent>
      </Card>
      <Card>
        <SectionHeader icon={WrenchIcon} title="Available tools" />
        <CardContent>
          {tools.length > 0 ? (
            <ul className="grid gap-x-6 sm:grid-cols-2 xl:grid-cols-4">
              {tools.map(({ id, name, summary }) => (
                <li key={id} className="border-t py-3">
                  <p className="font-medium">{name}</p>
                  <p className="text-muted-foreground">{summary}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              Every tool is switched off. The assistant can only chat.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export function AgentBotPage() {
  return (
    <PortalPage
      eyebrow="Govern"
      title="Agent bot"
      subtitle="Manage your AI assistant for enhanced customer service"
    >
      <Loadable
        query={useAgentBot()}
        skeleton={<PageSkeleton />}
        errorTitle="Agent bot could not be loaded"
      >
        {(agentBot) =>
          agentBot ? (
            <AgentBotDetails agentBot={agentBot} />
          ) : (
            <Card className="py-0">
              <EmptyState
                icon={BotOffIcon}
                title="There is no agent bot"
                description="It has been deleted, so customers get no automatic replies."
              />
            </Card>
          )
        }
      </Loadable>
    </PortalPage>
  )
}
