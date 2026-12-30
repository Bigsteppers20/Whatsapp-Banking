import type { ChatDetail } from "@/chat/types"
import { KeyValue } from "@/components/shared/key-value"
import { StatusBadge } from "@/components/shared/status"
import { statusTone, type StatusWord } from "@/components/shared/status-tone"
import { H4 } from "@/components/typography"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { getListLink, type useListParams } from "@/hooks/use-list-params"
import { formatDateTime } from "@/lib/format"
import { ContactLink } from "@/pages/chat/contact-list"

function Status({ word }: { word: StatusWord }) {
  return <StatusBadge tone={statusTone[word]}>{word}</StatusBadge>
}

/** Who the chat is with and their other chats, on top of the conversation. */
export function ContactDialog({
  chat,
  linkState,
  onClose,
}: {
  chat: ChatDetail
  linkState: ReturnType<typeof useListParams>["linkState"]
  onClose: () => void
}) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Contact details</DialogTitle>
        </DialogHeader>
        <dl>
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
        </dl>
        <section className="flex flex-col gap-3">
          <H4>Chat history</H4>
          <ul className="divide-y overflow-hidden rounded-lg border">
            {chat.history.map((item) => {
              const isOpen = item.id === chat.id
              return (
                <li key={item.id}>
                  <ContactLink
                    item={item}
                    time={item.lastMessageAt}
                    isOpen={isOpen}
                    // Back then returns to this chat, not to this dialog.
                    replace
                    onClick={(event) => {
                      if (!isOpen) return
                      event.preventDefault()
                      onClose()
                    }}
                    {...getListLink(`/chat/${item.id}`, linkState)}
                  />
                </li>
              )
            })}
          </ul>
        </section>
      </DialogContent>
    </Dialog>
  )
}
