import { useState } from "react"
import { cn } from "cn"
import { BotOffIcon, MessageCircleIcon, RotateCcwIcon } from "lucide-react"

import type { AgentBot } from "@/agent-bot/types"
import { useAgentBot, useTestReply } from "@/agent-bot/use-agent-bot"
import type { ChatEntry } from "@/chat/types"
import { PortalPage } from "@/components/layout/portal-page"
import { EmptyState, Loadable } from "@/components/shared/states"
import { Banner } from "@/components/shared/status"
import { H4, Muted } from "@/components/typography"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { isDemo } from "@/lib/demo-mode"
import { AgentBotAvatar } from "@/pages/agent-bot/agent-bot-avatar"
import { MessageBox } from "@/pages/chat/message-box"
import { Messages } from "@/pages/chat/messages"
import { panelHeight } from "@/pages/chat/split-view"

function TestConversation({
  agentBot,
  isRestarted,
}: {
  agentBot: AgentBot
  isRestarted: boolean
}) {
  const [messages, setMessages] = useState<ChatEntry[]>([])
  const { mutate: getReply, isPending, isError } = useTestReply()

  function add(
    conversation: ChatEntry[],
    message: Pick<ChatEntry, "author" | "text" | "options">
  ) {
    const next = [
      ...conversation,
      {
        ...message,
        id: String(conversation.length),
        sentAt: new Date().toISOString(),
      },
    ]
    setMessages(next)
    return next
  }

  function requestReply(conversation: ChatEntry[]) {
    getReply(conversation, {
      onSuccess: (reply) =>
        add(conversation, { author: "assistant", ...reply }),
    })
  }

  function send(text: string) {
    if (isPending) return
    requestReply(add(messages, { author: "customer", text }))
  }

  return (
    <Card
      role="region"
      aria-label={`Test chat with ${agentBot.name}`}
      className={cn("mx-auto w-full max-w-3xl gap-0 py-0", panelHeight)}
    >
      <header className="flex items-center gap-3 border-b px-6 py-4">
        <AgentBotAvatar agentBot={agentBot} className="size-9" />
        <div className="min-w-0 flex-1">
          <H4>{agentBot.name}</H4>
          <Muted>You are the customer in this chat</Muted>
        </div>
      </header>
      <Messages
        messages={messages}
        asCustomer
        onChoose={isPending ? undefined : send}
      >
        {messages.length === 0 ? (
          <EmptyState
            icon={MessageCircleIcon}
            title="Say hello to the assistant"
            description="Write a message below, or start with this one."
            action={
              <Button variant="outline" onClick={() => send("Hi")}>
                Hi
              </Button>
            }
          />
        ) : isPending ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner aria-hidden />
            The assistant is typing
          </p>
        ) : isError ? (
          <div
            role="alert"
            className="flex flex-wrap items-center gap-3 text-sm"
          >
            The assistant did not reply.
            <Button
              variant="outline"
              size="sm"
              onClick={() => requestReply(messages)}
            >
              Try again
            </Button>
          </div>
        ) : null}
      </Messages>
      <div className="border-t px-6 py-3">
        <MessageBox
          label="Write a message"
          isWaiting={isPending}
          autoFocus={isRestarted}
          onSend={({ text }) => send(text)}
        />
      </div>
    </Card>
  )
}

/** Lets staff try the assistant as a customer. Nothing here is saved. */
export function TestChatPage() {
  const [run, setRun] = useState(0)
  const query = useAgentBot()

  return (
    <PortalPage
      title="Test chat"
      subtitle="Try your assistant as a customer would, without saving anything"
      parents={[{ label: "Agent bot", to: "/agent-bot" }]}
      actions={
        query.data && (
          <Button variant="outline" onClick={() => setRun(run + 1)}>
            <RotateCcwIcon aria-hidden />
            Start again
          </Button>
        )
      }
    >
      <Loadable
        query={query}
        skeleton={
          <Skeleton
            role="status"
            aria-label="Loading"
            className={cn("mx-auto w-full max-w-3xl", panelHeight)}
          />
        }
        errorTitle="Agent bot could not be loaded"
      >
        {(agentBot) =>
          agentBot ? (
            <div className="flex flex-col gap-4">
              {isDemo && (
                <Banner tone="info" className="mx-auto w-full max-w-3xl">
                  These are scripted sample answers. The real assistant is not
                  connected yet.
                </Banner>
              )}
              <TestConversation
                key={run}
                agentBot={agentBot}
                isRestarted={run > 0}
              />
            </div>
          ) : (
            <Card className="py-0">
              <EmptyState
                icon={BotOffIcon}
                title="There is no agent bot"
                description="It has been deleted, so there is nothing to test."
              />
            </Card>
          )
        }
      </Loadable>
    </PortalPage>
  )
}
