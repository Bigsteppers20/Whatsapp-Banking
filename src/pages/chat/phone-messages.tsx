import { useEffect, useRef, type ReactNode } from "react"
import { cn } from "cn"
import { CheckCheckIcon, CheckIcon, ListIcon } from "lucide-react"

import type { ChatEntry } from "@/chat/types"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { formatTime } from "@/lib/format"
import { AttachedFile } from "@/pages/chat/messages"

/** The most choices WhatsApp shows as buttons. More become a list. */
const MAX_REPLY_BUTTONS = 3

function Message({
  message: { author, text, file, sentAt },
  isRead,
}: {
  message: ChatEntry
  isRead: boolean
}) {
  const isOwn = author === "customer"
  const Ticks = isRead ? CheckCheckIcon : CheckIcon

  return (
    <li
      className={cn(
        "flex max-w-[85%] flex-col gap-1 rounded-xl px-3 pt-2 pb-1.5 text-sm break-words shadow-xs",
        isOwn
          ? "self-end rounded-tr-sm bg-phone-sent"
          : "self-start rounded-tl-sm bg-card"
      )}
    >
      <span
        className={
          author === "staff" ? "text-xs font-medium text-primary" : "sr-only"
        }
      >
        {isOwn ? "You" : author === "staff" ? "Staff" : "Bot"}
      </span>
      {file && <AttachedFile file={file} />}
      {text && <p className="whitespace-pre-wrap">{text}</p>}
      <p className="flex items-center gap-1 self-end text-xs text-muted-foreground">
        <time dateTime={sentAt}>{formatTime(sentAt)}</time>
        {isOwn && (
          <>
            <Ticks
              aria-hidden
              className={cn("size-4", isRead && "text-phone-read")}
            />
            <span className="sr-only">{isRead ? "Read" : "Sent"}</span>
          </>
        )}
      </p>
    </li>
  )
}

/** The chat as the customer sees it, opened on the latest message. */
export function PhoneMessages({
  messages,
  unreadCount,
  onChoose,
  children,
}: {
  messages: ChatEntry[]
  /** How many of the customer's latest messages have not been read. */
  unreadCount: number
  /** Lets the options of the last message be chosen. */
  onChoose?: (option: string) => void
  /** Shown after the last message. */
  children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const listButtonRef = useRef<HTMLButtonElement>(null)
  const hasMore = Boolean(children)
  const own = messages.filter(({ author }) => author === "customer")
  const unread = new Set(own.slice(own.length - unreadCount))
  const options = onChoose ? (messages.at(-1)?.options ?? []) : []

  useEffect(() => {
    const element = ref.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages, hasMore])

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Messages on the phone"
      aria-live="polite"
      tabIndex={0}
      className="relative flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <ol className="flex flex-col gap-2">
        {messages.map((message) => (
          <Message
            key={message.id}
            message={message}
            isRead={!unread.has(message)}
          />
        ))}
      </ol>
      {options.length > MAX_REPLY_BUTTONS ? (
        <DropdownMenu>
          <DropdownMenuTrigger
            ref={listButtonRef}
            render={
              <Button
                variant="ghost"
                className="w-[85%] bg-card text-primary shadow-xs hover:bg-accent"
              />
            }
          >
            <ListIcon aria-hidden />
            Choose an option
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="customer-phone max-h-(--available-height) w-(--anchor-width)"
            // The button goes once something is chosen, but stays after Escape.
            finalFocus={() => listButtonRef.current ?? ref.current}
          >
            {options.map((option) => (
              <DropdownMenuItem
                key={option}
                className="py-2"
                onClick={() => onChoose?.(option)}
              >
                {option}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        options.map((option) => (
          <Button
            key={option}
            variant="ghost"
            className="h-auto min-h-9 w-[85%] bg-card whitespace-normal text-primary shadow-xs hover:bg-accent"
            onClick={() => {
              // The buttons are about to go, so keep the focus.
              ref.current?.focus({ preventScroll: true })
              onChoose?.(option)
            }}
          >
            {option}
          </Button>
        ))
      )}
      {children}
    </div>
  )
}
