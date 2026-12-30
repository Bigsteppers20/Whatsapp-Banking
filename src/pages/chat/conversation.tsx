import { useEffect, useRef } from "react"
import { cn } from "cn"
import type { LinkProps } from "react-router"

import type { ChatDetail, ChatEntry } from "@/chat/types"
import { Muted } from "@/components/typography"
import { Card } from "@/components/ui/card"
import { getCustomerLabel } from "@/customers/types"
import { formatDay, formatTime, toDateInput } from "@/lib/format"
import { ContactHeader } from "@/pages/chat/contact-header"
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

export function Conversation({
  chat,
  detailsLink,
}: {
  chat: ChatDetail
  detailsLink: Pick<LinkProps, "to" | "state">
}) {
  return (
    <Card
      role="region"
      aria-label={`Conversation with ${getCustomerLabel(chat)}`}
      className={cn("gap-0 py-0", panelHeight)}
    >
      <ContactHeader contact={chat} detailsLink={detailsLink} />
      <Messages messages={chat.messages} />
      <Muted className="border-t px-6 py-3 text-center">
        Viewing conversation between customer and chatbot
      </Muted>
    </Card>
  )
}
