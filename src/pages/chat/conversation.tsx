import { useState } from "react"
import { cn } from "cn"
import { HeadsetIcon } from "lucide-react"
import type { LinkProps } from "react-router"

import type { ChatDetail } from "@/chat/types"
import { useSendMessage, useSetHandler } from "@/chat/use-chat"
import { SubmitButton } from "@/components/shared/submit-button"
import { Muted } from "@/components/typography"
import { Card } from "@/components/ui/card"
import { getCustomerLabel } from "@/customers/types"
import { ContactHeader } from "@/pages/chat/contact-header"
import { MessageBox } from "@/pages/chat/message-box"
import { Messages } from "@/pages/chat/messages"
import { panelHeight } from "@/pages/chat/split-view"

/** Unsent text by chat id, so moving between chats does not lose it. */
export type Drafts = Map<string, string>

/** Who is answering, and the box to reply once that is a person. */
function ReplyBar({ chat, drafts }: { chat: ChatDetail; drafts: Drafts }) {
  const handler = useSetHandler(chat.id)
  const { mutateAsync: sendMessage } = useSendMessage(chat.id)
  // The button that was pressed is gone, so the focus moves to what replaced it.
  const [hasChanged, setHasChanged] = useState(false)

  function setHandler(handledBy: ChatDetail["handledBy"]) {
    if (handler.isPending) return
    handler.mutate(handledBy, { onSuccess: () => setHasChanged(true) })
  }

  if (!chat.isActive) {
    return <Muted>This chat has ended, so you cannot reply.</Muted>
  }

  if (chat.handledBy === "assistant") {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <Muted>Viewing conversation between customer and chatbot</Muted>
        <SubmitButton
          key="take-over"
          type="button"
          autoFocus={hasChanged}
          pending={handler.isPending}
          pendingLabel="Taking over"
          onClick={() => setHandler("staff")}
        >
          <HeadsetIcon aria-hidden />
          Take over chat
        </SubmitButton>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <Muted>The bot is paused</Muted>
        <SubmitButton
          key="hand-back"
          type="button"
          variant="ghost"
          size="sm"
          pending={handler.isPending}
          pendingLabel="Handing back"
          onClick={() => setHandler("assistant")}
        >
          Hand back to bot
        </SubmitButton>
      </div>
      <MessageBox
        label={`Message ${getCustomerLabel(chat)}`}
        draft={drafts.get(chat.id)}
        onDraftChange={(text) => drafts.set(chat.id, text)}
        onSend={sendMessage}
        allowFiles
        autoFocus={hasChanged}
      />
    </div>
  )
}

export function Conversation({
  chat,
  detailsLink,
  drafts,
}: {
  chat: ChatDetail
  detailsLink: Pick<LinkProps, "to" | "state">
  drafts: Drafts
}) {
  return (
    <Card
      role="region"
      aria-label={`Conversation with ${getCustomerLabel(chat)}`}
      className={cn("gap-0 py-0", panelHeight)}
    >
      <ContactHeader contact={chat} detailsLink={detailsLink} />
      <Messages messages={chat.messages} />
      <div className="border-t px-6 py-3">
        <ReplyBar chat={chat} drafts={drafts} />
      </div>
    </Card>
  )
}
