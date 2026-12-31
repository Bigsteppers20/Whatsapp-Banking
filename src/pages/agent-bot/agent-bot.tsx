import type { ReactNode } from "react"
import {
  BotOffIcon,
  MessageCircleIcon,
  PencilIcon,
  Trash2Icon,
  WrenchIcon,
} from "lucide-react"
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router"

import type { AgentBot } from "@/agent-bot/types"
import { useAgentBot, useDeleteAgentBot } from "@/agent-bot/use-agent-bot"
import { PortalPage } from "@/components/layout/portal-page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { SectionHeader } from "@/components/shared/section-header"
import { EmptyState, Loadable, PageSkeleton } from "@/components/shared/states"
import { H3 } from "@/components/typography"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatDate } from "@/lib/format"
import { AgentBotAvatar } from "@/pages/agent-bot/agent-bot-avatar"
import { EditDetailsDialog } from "@/pages/agent-bot/edit-details-dialog"
import { ToolList } from "@/pages/agent-bot/tool-list"

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium break-words">{children}</dd>
    </div>
  )
}

function DeleteButton({ agentBot }: { agentBot: AgentBot }) {
  const { mutateAsync: deleteAgentBot } = useDeleteAgentBot()

  return (
    <ConfirmDialog
      trigger={
        <Button
          variant="outline"
          className="self-start text-destructive hover:text-destructive"
        >
          <Trash2Icon aria-hidden />
          Delete agent
        </Button>
      }
      title="Delete agent bot?"
      description={`${agentBot.name} will stop replying to customers on every channel. This cannot be undone.`}
      action="Delete agent"
      pendingAction="Deleting"
      isDestructive
      onConfirm={() => deleteAgentBot()}
    />
  )
}

function AgentBotDetails({ agentBot }: { agentBot: AgentBot }) {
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
                to="/agent-bot/edit"
                state={{ isOpenedFromAgentBot: true }}
                className={buttonVariants({ variant: "outline" })}
              >
                <PencilIcon aria-hidden />
                Edit details
              </Link>
              <Link to="/agent-bot/test" className={buttonVariants()}>
                <MessageCircleIcon aria-hidden />
                Test chat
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
        <SectionHeader
          icon={WrenchIcon}
          title="Available tools"
          description="Switch a tool on or off. Changes are saved straight away."
        />
        <CardContent>
          <ToolList enabledTools={agentBot.enabledTools} />
        </CardContent>
      </Card>
      <DeleteButton agentBot={agentBot} />
    </div>
  )
}

/** `/agent-bot/edit` edits the details on top of the page. */
export function AgentBotPage() {
  const { dialog } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const query = useAgentBot()

  if (dialog && dialog !== "edit") return <Navigate to="/agent-bot" replace />

  function closeEdit() {
    // Someone who followed a link here has no agent bot page to go back to.
    if (state?.isOpenedFromAgentBot) void navigate(-1)
    else void navigate("/agent-bot", { replace: true })
  }

  return (
    <PortalPage
      eyebrow="Govern"
      title="Agent bot"
      subtitle="Manage your AI assistant for enhanced customer service"
    >
      <Loadable
        query={query}
        skeleton={<PageSkeleton />}
        errorTitle="Agent bot could not be loaded"
      >
        {(agentBot) =>
          agentBot ? (
            <>
              <AgentBotDetails agentBot={agentBot} />
              {dialog && (
                <EditDetailsDialog agentBot={agentBot} onClose={closeEdit} />
              )}
            </>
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
