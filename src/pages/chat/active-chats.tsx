import { useParams } from "react-router"

import { chatPeriods } from "@/chat/types"
import { useChatList, useOpenChat } from "@/chat/use-chat"
import { FilterSelect } from "@/components/shared/filter-select"
import { SearchField } from "@/components/shared/search-field"
import { Button } from "@/components/ui/button"
import { platforms } from "@/customers/types"
import { getListLink, useListParams } from "@/hooks/use-list-params"
import { ContactLink, ContactList } from "@/pages/chat/contact-list"
import { Conversation } from "@/pages/chat/conversation"
import { NothingOpen, OpenItem, SplitView } from "@/pages/chat/split-view"

function OpenChat({
  id,
  linkState,
}: {
  id: string
  linkState: ReturnType<typeof useListParams>["linkState"]
}) {
  return (
    <OpenItem query={useOpenChat(id)} record="chat">
      {(chat) => <Conversation chat={chat} linkState={linkState} />}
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
  const isFiltered = Boolean(search || platform || period)

  return (
    <SplitView
      listLabel="All chats"
      listLink={getListLink("/chat", linkState)}
      placeholder={
        <NothingOpen
          title="Select a chat to start messaging"
          description="Choose a conversation from the left panel to view messages, contact details and history."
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
      {chatId && <OpenChat key={chatId} id={chatId} linkState={linkState} />}
    </SplitView>
  )
}
