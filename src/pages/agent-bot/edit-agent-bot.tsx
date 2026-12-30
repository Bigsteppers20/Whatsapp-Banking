import { useState, type FormEvent } from "react"
import { BotIcon, Trash2Icon, WrenchIcon } from "lucide-react"
import { Link, Navigate, useNavigate } from "react-router"

import { agentTools, type AgentBot } from "@/agent-bot/types"
import {
  useAgentBot,
  useDeleteAgentBot,
  useUpdateAgentBot,
} from "@/agent-bot/use-agent-bot"
import { PortalPage } from "@/components/layout/portal-page"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { FieldRow } from "@/components/shared/form-card"
import { SectionHeader } from "@/components/shared/section-header"
import { Loadable, PageSkeleton } from "@/components/shared/states"
import { SubmitButton } from "@/components/shared/submit-button"
import { SwitchField } from "@/components/shared/switch-field"
import { TextField } from "@/components/shared/text-field"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  focusFirstError,
  getText,
  isWebUrl,
  type FieldErrors,
} from "@/lib/form"

function EditForm({ agentBot }: { agentBot: AgentBot }) {
  const navigate = useNavigate()
  const update = useUpdateAgentBot()
  const { mutateAsync: deleteAgentBot } = useDeleteAgentBot()
  const [errors, setErrors] = useState<
    FieldErrors<"name" | "avatarUrl" | "bankName">
  >({})

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (update.isPending) return

    const data = new FormData(event.currentTarget)
    const name = getText(data, "name")
    const avatarUrl = getText(data, "avatarUrl")
    const bankName = getText(data, "bankName")
    const nextErrors = {
      name: name ? undefined : "Enter a name for the assistant",
      avatarUrl:
        !avatarUrl || isWebUrl(avatarUrl)
          ? undefined
          : "Enter a complete URL, starting with https://",
      bankName: bankName ? undefined : "Enter the bank name",
    }
    setErrors(nextErrors)
    if (focusFirstError(event.currentTarget, nextErrors)) return

    update.mutate(
      {
        name,
        avatarUrl,
        bankName,
        branch: getText(data, "branch"),
        enabledTools: agentTools
          .map(({ id }) => id)
          .filter((id) => data.has(id)),
      },
      { onSuccess: () => void navigate("/agent-bot", { replace: true }) }
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Card>
        <SectionHeader icon={BotIcon} title="Agent information" />
        <CardContent>
          <FieldRow>
            <TextField
              id="name"
              label="AI name"
              autoComplete="off"
              defaultValue={agentBot.name}
              error={errors.name}
            />
            <TextField
              id="avatarUrl"
              label="AI avatar URL"
              type="url"
              autoComplete="off"
              placeholder="https://example.com/avatar.png"
              defaultValue={agentBot.avatarUrl}
              error={errors.avatarUrl}
            />
            <TextField
              id="bankName"
              label="Bank name"
              autoComplete="off"
              defaultValue={agentBot.bankName}
              error={errors.bankName}
            />
            <TextField
              id="branch"
              label="Branch name"
              autoComplete="off"
              defaultValue={agentBot.branch}
            />
          </FieldRow>
        </CardContent>
      </Card>
      <Card>
        <SectionHeader icon={WrenchIcon} title="Agent tools" />
        <CardContent>
          <ul className="grid gap-x-8 lg:grid-cols-2">
            {agentTools.map(({ id, settingName, description }) => (
              <li key={id} className="border-t py-3">
                <SwitchField
                  id={id}
                  label={settingName}
                  description={description}
                  defaultChecked={agentBot.enabledTools.includes(id)}
                />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
      <div className="flex flex-wrap justify-between gap-2">
        <ConfirmDialog
          trigger={
            <Button
              variant="outline"
              className="text-destructive hover:text-destructive"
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
        <div className="flex gap-2">
          <Link
            to="/agent-bot"
            className={buttonVariants({ variant: "outline" })}
          >
            Cancel
          </Link>
          <SubmitButton pending={update.isPending} pendingLabel="Saving">
            Save changes
          </SubmitButton>
        </div>
      </div>
    </form>
  )
}

export function EditAgentBotPage() {
  return (
    <PortalPage
      title="Edit agent tools"
      parents={[{ label: "Agent bot", to: "/agent-bot" }]}
    >
      <Loadable
        query={useAgentBot()}
        skeleton={<PageSkeleton />}
        errorTitle="Agent bot could not be loaded"
      >
        {(agentBot) =>
          agentBot ? (
            <EditForm agentBot={agentBot} />
          ) : (
            // Deleted, just now or earlier.
            <Navigate to="/agent-bot" replace />
          )
        }
      </Loadable>
    </PortalPage>
  )
}
