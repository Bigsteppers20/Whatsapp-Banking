import { useState, type ReactNode } from "react"
import { HeadsetIcon, MessageCircleIcon, SearchXIcon } from "lucide-react"

import { PersonAvatar } from "@/components/shared/person-avatar"
import { SearchField } from "@/components/shared/search-field"
import { EmptyState, Loadable, TableSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { customersApi } from "@/customers/customers-api"
import {
  getCustomerLabel,
  type Chat,
  type ChatMessage,
  type Customer,
} from "@/customers/types"
import { useCustomerHistory } from "@/customers/use-customers"
import { formatDateTime } from "@/lib/format"
import { NoRecords } from "@/pages/customers/no-records"

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  )
}

const authorNames: Record<ChatMessage["author"], string> = {
  customer: "Customer",
  assistant: "AI assistant",
  staff: "Staff",
}

function Message({
  message,
  customer,
}: {
  message: ChatMessage
  customer: Customer
}) {
  const fromCustomer = message.author === "customer"

  return (
    <li className="flex gap-3 border-b px-6 py-4 last:border-0">
      {fromCustomer ? (
        <PersonAvatar name={getCustomerLabel(customer)} />
      ) : (
        <Avatar aria-hidden className="size-9 after:hidden">
          <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground [&_svg]:size-4">
            {message.author === "staff" ? <HeadsetIcon /> : "AI"}
          </AvatarFallback>
        </Avatar>
      )}
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="font-medium">{authorNames[message.author]}</p>
          <time
            dateTime={message.sentAt}
            className="text-xs text-muted-foreground tabular-nums"
          >
            {formatDateTime(message.sentAt)}
          </time>
          <span className="text-xs text-muted-foreground uppercase">
            {message.language}
          </span>
          <StatusBadge tone={statusTone[message.sentiment]}>
            {message.sentiment}
          </StatusBadge>
        </div>
        <p lang={message.language} className="break-words whitespace-pre-wrap">
          {message.text}
        </p>
      </div>
    </li>
  )
}

function Conversation({ chat, customer }: { chat: Chat; customer: Customer }) {
  const [search, setSearch] = useState("")
  const text = search.trim().toLowerCase()
  const messages = chat.messages.filter((message) =>
    message.text.toLowerCase().includes(text)
  )

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b px-6 py-4">
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          <Fact label="Platform">{chat.platform}</Fact>
          <Fact label="Started">{formatDateTime(chat.startedAt)}</Fact>
          <Fact label="Messages">{chat.messages.length}</Fact>
        </dl>
        <SearchField
          label="Search messages"
          value={search}
          onChange={setSearch}
        />
      </div>
      {messages.length > 0 ? (
        <ol aria-label="Messages">
          {messages.map((message) => (
            <Message key={message.id} message={message} customer={customer} />
          ))}
        </ol>
      ) : (
        <EmptyState
          icon={SearchXIcon}
          title="No messages match your search"
          description="Try a different word, or clear the search."
          action={
            <Button variant="outline" onClick={() => setSearch("")}>
              Clear search
            </Button>
          }
        />
      )}
    </Card>
  )
}

export function ChatsTab({ customer }: { customer: Customer }) {
  const query = useCustomerHistory("chats", customer.id, customersApi.getChat)

  return (
    <Loadable
      query={query}
      skeleton={<TableSkeleton rows={6} />}
      errorTitle="Chats could not be loaded"
    >
      {(chat) =>
        chat ? (
          <Conversation chat={chat} customer={customer} />
        ) : (
          <NoRecords
            icon={MessageCircleIcon}
            records="chats"
            customer={customer}
          />
        )
      }
    </Loadable>
  )
}
