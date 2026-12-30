import { useEffect, useRef } from "react"
import { cn } from "cn"

import type { ChatDetail, ChatEntry } from "@/chat/types"
import { DetailsCard } from "@/components/shared/details-card"
import { KeyValue } from "@/components/shared/key-value"
import { StatusBadge } from "@/components/shared/status"
import { statusTone, type StatusWord } from "@/components/shared/status-tone"
import { H4, Muted } from "@/components/typography"
import { Card, CardHeader } from "@/components/ui/card"
import { getCustomerLabel } from "@/customers/types"
import { getListLink, type useListParams } from "@/hooks/use-list-params"
import {
  formatDateTime,
  formatDay,
  formatTime,
  toDateInput,
} from "@/lib/format"
import { ContactHeader } from "@/pages/chat/contact-header"
import { ContactLink } from "@/pages/chat/contact-list"
import { panelHeight } from "@/pages/chat/split-view"

function Message({ message }: { message: ChatEntry }) {
  const { author, text, options, sentAt } = message
  const fromCustomer = author === "customer"

  return (
    <li
      className={cn(
        "flex max-w-[85%] flex-col gap-1",
        fromCustomer ? "items-start self-start" : "items-end self-end"
      )}
    >
      <div
        className={cn(
          "max-w-full rounded-xl px-4 py-2.5 break-words",
          fromCustomer ? "border bg-card" : "bg-primary-tint"
        )}
      >
        <p className="whitespace-pre-wrap">{text}</p>
        {options && (
          <ul
            className={cn(
              "mt-2 list-disc gap-x-8 pl-5",
              options.length > 5 && "sm:columns-2"
            )}
          >
            {options.map((option) => (
              <li key={option}>{option}</li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-muted-foreground">
        {fromCustomer ? <span className="sr-only">Customer, </span> : "Bot, "}
        <time dateTime={sentAt}>{formatTime(sentAt)}</time>
      </p>
    </li>
  )
}

function Messages({ messages }: { messages: ChatEntry[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const days = new Set(messages.map(({ sentAt }) => toDateInput(sentAt)))

  // Opens on the latest message.
  useEffect(() => {
    const element = ref.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages])

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Messages"
      tabIndex={0}
      className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {messages.length === 0 && <Muted>There are no messages yet.</Muted>}
      {[...days].map((day) => (
        <section key={day} className="flex flex-col gap-4">
          <h5 className="text-center text-xs text-muted-foreground">
            {formatDay(day)}
          </h5>
          <ol className="flex flex-col gap-4">
            {messages
              .filter(({ sentAt }) => toDateInput(sentAt) === day)
              .map((message) => (
                <Message key={message.id} message={message} />
              ))}
          </ol>
        </section>
      ))}
    </div>
  )
}

function Status({ word }: { word: StatusWord }) {
  return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
}

export function Conversation({
  chat,
  linkState,
}: {
  chat: ChatDetail
  linkState: ReturnType<typeof useListParams>["linkState"]
}) {
  return (
    <div className="grid items-start gap-4 @5xl:grid-cols-[minmax(0,1fr)_17rem]">
      <Card
        role="region"
        aria-label={`Conversation with ${getCustomerLabel(chat)}`}
        className={cn("gap-0 py-0", panelHeight)}
      >
        <ContactHeader contact={chat} />
        <Messages messages={chat.messages} />
        <Muted className="border-t px-6 py-3 text-center">
          Viewing conversation between customer and chatbot
        </Muted>
      </Card>
      <div className="flex min-w-0 flex-col gap-4">
        <DetailsCard title="Contact details">
          <KeyValue label="Full name">{chat.name ?? "–"}</KeyValue>
          <KeyValue label="Phone number">
            <span className="whitespace-nowrap">{chat.phone}</span>
          </KeyValue>
          <KeyValue label="Platform">{chat.platform}</KeyValue>
          <KeyValue label="Verification status">
            <Status word={chat.verified ? "Verified" : "Not verified"} />
          </KeyValue>
          <KeyValue label="Activity status">
            <Status word={chat.isActive ? "Active" : "Inactive"} />
          </KeyValue>
          <KeyValue label="Last active">
            {formatDateTime(chat.lastMessageAt)}
          </KeyValue>
        </DetailsCard>
        <Card className="gap-4 pb-0">
          <CardHeader>
            <H4>Chat history</H4>
          </CardHeader>
          <ul className="divide-y border-t">
            {chat.history.map((item) => (
              <li key={item.id}>
                <ContactLink
                  item={item}
                  time={item.lastMessageAt}
                  isOpen={item.id === chat.id}
                  {...getListLink(`/chat/${item.id}`, linkState)}
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}
