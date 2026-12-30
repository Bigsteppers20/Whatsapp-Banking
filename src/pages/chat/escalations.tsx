import { cn } from "cn"
import { MessageCircleIcon } from "lucide-react"
import { Link, useParams } from "react-router"

import type { EscalatedChat } from "@/chat/types"
import { useEscalationList, useOpenEscalation } from "@/chat/use-chat"
import { KeyValue } from "@/components/shared/key-value"
import { SearchField } from "@/components/shared/search-field"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { H4, Muted } from "@/components/typography"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { getCustomerLabel } from "@/customers/types"
import { getListLink, useListParams } from "@/hooks/use-list-params"
import { formatDateTime } from "@/lib/format"
import { ContactHeader } from "@/pages/chat/contact-header"
import { ContactLink, ContactList } from "@/pages/chat/contact-list"
import {
  NothingOpen,
  OpenItem,
  panelHeight,
  SplitView,
} from "@/pages/chat/split-view"

const LIST_PATH = "/chat/escalations"

function EscalationDetail({ escalation }: { escalation: EscalatedChat }) {
  const { priority, reason, mood, phone, platform, escalatedAt } = escalation
  const verification = escalation.verified ? "Verified" : "Not verified"

  return (
    <Card
      role="region"
      aria-label={`Escalation from ${getCustomerLabel(escalation)}`}
      className={cn("gap-0 py-0", panelHeight)}
    >
      <ContactHeader contact={escalation}>
        <StatusBadge tone={statusTone[priority]}>{priority}</StatusBadge>
      </ContactHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-8 overflow-y-auto p-6">
        <section className="flex flex-col gap-1">
          <h5 className="text-sm font-medium text-muted-foreground">
            Reason for escalation
          </h5>
          <p className="max-w-prose text-base break-words">{reason}</p>
        </section>
        <div className="grid gap-8 @4xl:grid-cols-2">
          <section>
            <H4>Sentiment of customer</H4>
            <dl>
              <KeyValue label="Mood">
                <StatusBadge tone={statusTone[mood]}>{mood}</StatusBadge>
              </KeyValue>
            </dl>
          </section>
          <section>
            <H4>Contact details</H4>
            <dl>
              <KeyValue label="Phone number">{phone}</KeyValue>
              <KeyValue label="Platform">{platform}</KeyValue>
              <KeyValue label="Time">{formatDateTime(escalatedAt)}</KeyValue>
              <KeyValue label="Status">
                <StatusBadge tone={statusTone[verification]}>
                  {verification}
                </StatusBadge>
              </KeyValue>
            </dl>
          </section>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t px-6 py-3">
        <Muted>Viewing escalated conversation. Open the chat to respond.</Muted>
        <Link to={`/chat/${escalation.chatId}`} className={buttonVariants()}>
          <MessageCircleIcon aria-hidden />
          Open chat
        </Link>
      </div>
    </Card>
  )
}

function OpenEscalation({ id }: { id: string }) {
  return (
    <OpenItem query={useOpenEscalation(id)} record="escalation">
      {(escalation) => <EscalationDetail escalation={escalation} />}
    </OpenItem>
  )
}

export function Escalations() {
  const { escalationId } = useParams()
  const { search, searchText, setSearchText, linkState } = useListParams()
  const query = useEscalationList(search)

  return (
    <SplitView
      listLabel="All escalations"
      listLink={getListLink(LIST_PATH, linkState)}
      placeholder={
        <NothingOpen
          title="Select an escalation to view details"
          description="Choose an escalation from the left panel to view the customer request, contact details and sentiment analysis."
        />
      }
      list={
        <ContactList
          label="Escalations"
          records="escalations"
          query={query}
          isFiltered={Boolean(search)}
          empty={{
            title: "No escalations",
            description: "Chats passed to a human agent will show here.",
          }}
          noResults="Try another name."
          filters={
            <SearchField
              label="Search escalated chats"
              className="sm:w-full"
              value={searchText}
              onChange={setSearchText}
            />
          }
        >
          {(escalation) => (
            <ContactLink
              item={escalation}
              time={escalation.escalatedAt}
              status={escalation.priority}
              isOpen={escalation.id === escalationId}
              {...getListLink(`${LIST_PATH}/${escalation.id}`, linkState)}
            />
          )}
        </ContactList>
      }
    >
      {escalationId && <OpenEscalation id={escalationId} />}
    </SplitView>
  )
}
