import { useEffect, useRef } from "react"
import { RotateCcwIcon, XIcon } from "lucide-react"
import { Link } from "react-router"

import { useAgentBot } from "@/agent-bot/use-agent-bot"
import { mockCustomer } from "@/chat/demo-chat"
import { useMockPhone } from "@/chat/use-mock-phone"
import { IconButton } from "@/components/shared/icon-button"
import { H4 } from "@/components/typography"
import { Button } from "@/components/ui/button"
import { AgentBotAvatar } from "@/pages/agent-bot/agent-bot-avatar"
import { MessageBox } from "@/pages/chat/message-box"
import { PhoneMessages } from "@/pages/chat/phone-messages"

const statusText = {
  bot: "The bot is answering.",
  nobody: "Waiting for staff. Open the chat and choose “Take over chat”.",
  staff: "Staff are answering. The bot is paused.",
}

const onNavy =
  "text-sidebar-foreground hover:bg-white/10 hover:text-white dark:hover:bg-white/10"

/**
 * A mock of the customer's phone, to try both sides of a chat on one screen.
 * What is written here shows in the back office, and nothing leaves the browser.
 */
export default function CustomerPhone({
  focusKey,
  onClose,
}: {
  /** The focus moves to the message box when this changes. */
  focusKey: number
  onClose: () => void
}) {
  const screenRef = useRef<HTMLDivElement>(null)
  const { data: agentBot } = useAgentBot()
  const phone = useMockPhone()
  const { chatId, messages, isTyping, send } = phone
  const bankName = agentBot?.bankName ?? "Sample Bank"

  function focusMessageBox() {
    screenRef.current?.querySelector("textarea")?.focus()
  }

  useEffect(focusMessageBox, [focusKey])

  function say(text: string) {
    send({ text, file: null })
  }

  return (
    <aside
      aria-label="Customer phone"
      className="sticky top-0 mx-auto flex h-dvh max-w-md flex-col gap-3 px-3 py-4 text-sidebar-foreground"
    >
      <div className="flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <H4>Customer phone</H4>
          <p className="text-xs text-sidebar-muted-foreground">
            A mock. Nothing is sent to WhatsApp.
          </p>
        </div>
        <IconButton
          icon={RotateCcwIcon}
          label="Start again"
          subject="customer phone"
          className={onNavy}
          disabled={!chatId}
          onClick={() => {
            focusMessageBox()
            phone.startAgain()
          }}
        />
        <IconButton
          icon={XIcon}
          label="Close"
          subject="customer phone"
          className={onNavy}
          onClick={onClose}
        />
      </div>

      <div
        ref={screenRef}
        className="customer-phone flex min-h-0 flex-1 flex-col overflow-hidden rounded-[2rem] border-6 border-black bg-background text-foreground ring-1 ring-white/20"
      >
        <header className="flex items-center gap-3 bg-phone-header px-4 py-3 text-phone-header-foreground">
          {agentBot && (
            <AgentBotAvatar agentBot={agentBot} className="size-9" />
          )}
          <div className="min-w-0">
            <p className="truncate font-medium">{bankName}</p>
            <p className="text-xs">{isTyping ? "typing…" : "online"}</p>
          </div>
        </header>
        <PhoneMessages
          messages={messages}
          unreadCount={phone.unreadCount}
          onChoose={isTyping ? undefined : say}
        >
          {messages.length === 0 && (
            <div className="m-auto flex flex-col items-center gap-3 rounded-xl bg-card p-4 text-center text-sm shadow-xs">
              <p>
                You are <b>{mockCustomer.name}</b>, a customer of the bank. Say
                hello to start.
              </p>
              <Button
                onClick={() => {
                  focusMessageBox()
                  say("Hi")
                }}
              >
                Say hi
              </Button>
            </div>
          )}
          {isTyping && (
            <p className="self-start rounded-xl rounded-tl-sm bg-card px-3 py-3 shadow-xs">
              <span className="sr-only">The bot is typing</span>
              <span aria-hidden className="flex gap-1">
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    className="size-1.5 animate-pulse rounded-full bg-muted-foreground"
                    style={{ animationDelay: `${delay}ms` }}
                  />
                ))}
              </span>
            </p>
          )}
        </PhoneMessages>
        <div className="border-t bg-muted px-2 pt-2 pb-3">
          <MessageBox
            label={`Message to ${bankName}`}
            isWaiting={isTyping}
            allowFiles
            onSend={send}
          />
        </div>
      </div>

      <div className="flex min-h-10 flex-wrap items-center gap-x-2 text-sm">
        <p role="status">{chatId && statusText[phone.answeredBy]}</p>
        {chatId && (
          <Link
            to={`/chat/${chatId}`}
            className="rounded-sm font-medium underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            See it in Chat
          </Link>
        )}
      </div>
    </aside>
  )
}
