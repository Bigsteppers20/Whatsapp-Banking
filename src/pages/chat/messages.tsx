import { useEffect, useRef, type ReactNode } from "react"
import { cn } from "cn"
import { FileTextIcon } from "lucide-react"

import type { ChatEntry, ChatFile } from "@/chat/types"
import { Muted } from "@/components/typography"
import { Button } from "@/components/ui/button"
import {
  formatDay,
  formatFileSize,
  formatTime,
  toDateInput,
} from "@/lib/format"

type Author = ChatEntry["author"]

const authorNames: Record<Author, string> = {
  customer: "Customer",
  assistant: "Bot",
  staff: "Staff",
}

export function AttachedFile({ file }: { file: ChatFile }) {
  const { name, size, isImage, url } = file

  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex min-w-0 items-center gap-3 rounded-lg outline-none hover:underline focus-visible:ring-2 focus-visible:ring-current"
    >
      {isImage ? (
        <img src={url} alt={name} className="h-40 max-w-full rounded-lg" />
      ) : (
        <>
          <FileTextIcon aria-hidden className="size-5 shrink-0" />
          <span className="min-w-0">
            <span className="block font-medium break-all">{name}</span>
            <span className="block text-xs">{formatFileSize(size)}</span>
          </span>
        </>
      )}
    </a>
  )
}

function Message({
  message,
  asCustomer,
  onChoose,
}: {
  message: ChatEntry
  asCustomer: boolean
  /** Makes the options buttons. */
  onChoose?: (option: string) => void
}) {
  const { author, text, options, file, sentAt } = message
  const fromCustomer = author === "customer"
  const isOwnSide = fromCustomer === asCustomer
  const isYou = asCustomer && fromCustomer
  // A person on this side of the chat stands out from the bot.
  const isSolid = isYou || author === "staff"

  return (
    <li
      className={cn(
        "flex max-w-[85%] flex-col gap-1",
        isOwnSide ? "items-end self-end" : "items-start self-start"
      )}
    >
      <div
        className={cn(
          "flex max-w-full flex-col gap-2 rounded-2xl px-4 py-2.5 break-words",
          isOwnSide ? "rounded-br-md" : "rounded-bl-md",
          isSolid
            ? "bg-primary text-primary-foreground"
            : fromCustomer
              ? "border bg-card"
              : "bg-bubble"
        )}
      >
        {file && <AttachedFile file={file} />}
        {text && <p className="whitespace-pre-wrap">{text}</p>}
        {options &&
          (onChoose ? (
            <ul className="flex flex-wrap gap-2">
              {options.map((option) => (
                <li key={option}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onChoose(option)}
                  >
                    {option}
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <ul
              className={cn(
                "list-disc gap-x-8 pl-5",
                options.length > 5 && "sm:columns-2"
              )}
            >
              {options.map((option) => (
                <li key={option}>{option}</li>
              ))}
            </ul>
          ))}
      </div>
      <p className="text-xs text-muted-foreground">
        <span className={fromCustomer && !isYou ? "sr-only" : undefined}>
          {isYou ? "You" : authorNames[author]},{" "}
        </span>
        <time dateTime={sentAt}>{formatTime(sentAt)}</time>
      </p>
    </li>
  )
}

/** A conversation, opened on its latest message. */
export function Messages({
  messages,
  asCustomer = false,
  onChoose,
  children,
}: {
  messages: ChatEntry[]
  /** Puts the customer on the right, as they see it on their phone. */
  asCustomer?: boolean
  /** Lets the options of the last message be chosen. */
  onChoose?: (option: string) => void
  /** Shown after the last message. */
  children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const days = new Set(messages.map(({ sentAt }) => toDateInput(sentAt)))
  const hasMore = Boolean(children)

  useEffect(() => {
    const element = ref.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages, hasMore])

  return (
    <div
      ref={ref}
      role="region"
      aria-label="Messages"
      aria-live="polite"
      tabIndex={0}
      onClick={({ target }) => {
        // A button that was pressed here is about to go, so keep the focus.
        if (target instanceof Element && target.closest("button")) {
          ref.current?.focus({ preventScroll: true })
        }
      }}
      className="relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto bg-background p-6 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
    >
      {messages.length === 0 && !hasMore && (
        <Muted>There are no messages yet.</Muted>
      )}
      {[...days].map((day) => (
        <section key={day} className="flex flex-col gap-4">
          <h5 className="self-center rounded-full border bg-card px-3 py-1 text-xs font-normal text-muted-foreground">
            {formatDay(day)}
          </h5>
          <ol className="flex flex-col gap-4">
            {messages
              .filter(({ sentAt }) => toDateInput(sentAt) === day)
              .map((message) => (
                <Message
                  key={message.id}
                  message={message}
                  asCustomer={asCustomer}
                  onChoose={message === messages.at(-1) ? onChoose : undefined}
                />
              ))}
          </ol>
        </section>
      ))}
      {children}
    </div>
  )
}
