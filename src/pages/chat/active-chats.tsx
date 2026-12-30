import { useState } from "react"
import { Navigate, useLocation, useNavigate, useParams } from "react-router"

import { chatPeriods } from "@/chat/types"
import { useChatList, useOpenChat } from "@/chat/use-chat"
import { FilterSelect } from "@/components/shared/filter-select"
import { SearchField } from "@/components/shared/search-field"
import { Button } from "@/components/ui/button"
import { platforms } from "@/customers/types"
import { getListLink, useListParams } from "@/hooks/use-list-params"
import { ContactDialog } from "@/pages/chat/contact-dialog"
import { ContactLink, ContactList } from "@/pages/chat/contact-list"
import { Conversation, type Drafts } from "@/pages/chat/conversation"
import { NothingOpen, OpenItem, SplitView } from "@/pages/chat/split-view"

/** `/chat/1` shows a chat and `/chat/1/contact` its contact details on top. */
function OpenChat({
  id,
  linkState,
  drafts,
}: {
  id: string
  drafts: Drafts
  linkState: ReturnType<typeof useListParams>["linkState"]
}) {
  const { dialog } = useParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const query = useOpenChat(id)
  const chatLink = getListLink(`/chat/${id}`, linkState)
  const detailsLink = getListLink(`/chat/${id}/contact`, linkState)

  if (dialog && dialog !== "contact") {
    return <Navigate {...chatLink} replace />
  }

  function closeDetails() {
    // Someone who followed a link here has no chat page to go back to.
    if (state?.isOpenedFromChat) void navigate(-1)
    else void navigate(chatLink.to, { state: chatLink.state, replace: true })
  }

  return (
    <OpenItem query={query} record="chat">
      {(chat) => (
        <>
          <Conversation
            chat={chat}
            drafts={drafts}
            detailsLink={{
              to: detailsLink.to,
              state: { ...detailsLink.state, isOpenedFromChat: true },
            }}
          />
          {dialog && (
            <ContactDialog
              chat={chat}
              linkState={linkState}
              onClose={closeDetails}
            />
          )}
        </>
      )}
    </OpenItem>
  )
}

export function ActiveChats() {
  const { chatId } = useParams()
  const list = useListParams()
  const { search, linkState } = list
  const platform = list.getFilter("platform", platforms)
  const period = list.getFilter("time", chatPeriods)
  const query = useChatList({ search, platform, period })
  const [drafts] = useState<Drafts>(() => new Map())
  const isFiltered = Boolean(search || platform || period)

  return (
    <SplitView
      listLabel="All chats"
      listLink={getListLink("/chat", linkState)}
      placeholder={
        <NothingOpen
          title="Select a chat to start messaging"
          description="Choose a conversation from the left panel to view messages, contact details and history. You can send text, images, and files."
        />
      }
      list={
        <ContactList
          label="Chats"
          records="chats"
          query={query}
          isFiltered={isFiltered}
          empty={{
            title: "No active chats",
            description: "New customer conversations will show here.",
          }}
          noResults="Try another name, platform or time."
          filters={
            <>
              <SearchField
                label="Search chats"
                className="sm:w-full"
                value={list.searchText}
                onChange={list.setSearchText}
              />
              <div className="flex flex-wrap gap-2">
                <FilterSelect
                  label="Platform"
                  allLabel="All platforms"
                  options={platforms}
                  value={platform}
                  onChange={(value) => list.setFilter("platform", value)}
                />
                <FilterSelect
                  label="Time"
                  allLabel="All time"
                  options={chatPeriods}
                  value={period}
                  onChange={(value) => list.setFilter("time", value)}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2 self-start"
                disabled={!isFiltered}
                onClick={() => list.clearAll("platform", "time")}
              >
                Clear filters
              </Button>
            </>
          }
        >
          {(chat) => (
            <ContactLink
              item={chat}
              time={chat.lastMessageAt}
              status={chat.verified ? "Verified" : "Not verified"}
              isOpen={chat.id === chatId}
              {...getListLink(`/chat/${chat.id}`, linkState)}
            />
          )}
        </ContactList>
      }
    >
      {chatId && (
        <OpenChat
          key={chatId}
          id={chatId}
          linkState={linkState}
          drafts={drafts}
        />
      )}
    </SplitView>
  )
}
