import { useState } from "react"
import {
  ChevronDownIcon,
  FileTextIcon,
  GlobeIcon,
  PlusIcon,
  SearchXIcon,
  Trash2Icon,
  UploadIcon,
} from "lucide-react"
import { Link, useSearchParams } from "react-router"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { DataTable, type Column } from "@/components/shared/data-table"
import { IconButton } from "@/components/shared/icon-button"
import { SearchField } from "@/components/shared/search-field"
import { EmptyState, Loadable, TableSkeleton } from "@/components/shared/states"
import { StatusBadge } from "@/components/shared/status"
import { statusTone } from "@/components/shared/status-tone"
import { H3 } from "@/components/typography"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  knowledgeKinds,
  type KnowledgeItem,
  type KnowledgeKind,
} from "@/knowledge/types"
import {
  kindLabels,
  useDeleteKnowledge,
  useKnowledge,
} from "@/knowledge/use-knowledge"
import { capitalize, formatDate, formatFileSize } from "@/lib/format"

const emptyDescriptions: Record<KnowledgeKind, string> = {
  documents: "Upload documents so the assistant can answer from them.",
  "web-pages": "Add pages so the assistant can answer from them.",
}

function AddMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button />}>
        <PlusIcon aria-hidden />
        Add document
        <ChevronDownIcon aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          render={<Link to="/settings/knowledge-base/documents/new" />}
        >
          <UploadIcon aria-hidden />
          Upload documents
        </DropdownMenuItem>
        <DropdownMenuItem
          render={<Link to="/settings/knowledge-base/web-pages/new" />}
        >
          <GlobeIcon aria-hidden />
          Add web page
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function DeleteButton({
  kind,
  item,
}: {
  kind: KnowledgeKind
  item: KnowledgeItem
}) {
  const { mutateAsync: deleteItem } = useDeleteKnowledge(kind, item)
  const label = kindLabels[kind]

  return (
    <ConfirmDialog
      trigger={
        <IconButton
          icon={Trash2Icon}
          label="Delete"
          subject={item.name}
          className="text-destructive hover:text-destructive"
        />
      }
      title={`Delete ${label}?`}
      description={`The assistant will no longer use ${item.name} in its answers.`}
      action={`Delete ${label}`}
      pendingAction="Deleting"
      isDestructive
      onConfirm={() => deleteItem()}
    />
  )
}

function getColumns(kind: KnowledgeKind): Column<KnowledgeItem>[] {
  return [
    {
      header: capitalize(kindLabels[kind]),
      isRowName: true,
      cell: ({ name }) => (
        <span className="block max-w-md min-w-40 break-words whitespace-normal">
          {name}
        </span>
      ),
    },
    ...(kind === "documents"
      ? [
          {
            header: "Size",
            cell: ({ sizeBytes }: KnowledgeItem) => (
              <span className="tabular-nums">
                {sizeBytes === null ? "–" : formatFileSize(sizeBytes)}
              </span>
            ),
          },
        ]
      : []),
    {
      header: "Added",
      cell: ({ addedAt }) => (
        <span className="tabular-nums">{formatDate(addedAt)}</span>
      ),
    },
    {
      header: "Status",
      cell: ({ status }) => (
        <StatusBadge tone={statusTone[status]}>{status}</StatusBadge>
      ),
    },
    {
      header: "Actions",
      align: "right",
      cell: (item) => (
        <div className="-mr-2 flex justify-end">
          <DeleteButton kind={kind} item={item} />
        </div>
      ),
    },
  ]
}

function KnowledgeTable({
  kind,
  search,
  onClearSearch,
}: {
  kind: KnowledgeKind
  search: string
  onClearSearch: () => void
}) {
  const query = useKnowledge(kind)
  const records = `${kindLabels[kind]}s`
  const text = search.trim().toLowerCase()

  return (
    <Loadable
      query={query}
      skeleton={<TableSkeleton rows={4} />}
      errorTitle={`${capitalize(records)} could not be loaded`}
    >
      {(items) => {
        const found = items.filter(({ name }) =>
          name.toLowerCase().includes(text)
        )
        return (
          <Card className="gap-0 py-0">
            {found.length > 0 ? (
              <DataTable
                label={capitalize(records)}
                columns={getColumns(kind)}
                rows={found}
              />
            ) : items.length > 0 ? (
              <EmptyState
                icon={SearchXIcon}
                title={`No ${records} match your search`}
                description="Try a different word, or clear the search."
                action={
                  <Button variant="outline" onClick={onClearSearch}>
                    Clear search
                  </Button>
                }
              />
            ) : (
              <EmptyState
                isAwaiting
                icon={kind === "documents" ? FileTextIcon : GlobeIcon}
                title={`No ${records} found`}
                description={emptyDescriptions[kind]}
              />
            )}
          </Card>
        )
      }}
    </Loadable>
  )
}

/** The kind shown is in the address: `?view=web-pages`. */
export function KnowledgeTab() {
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState("")
  const kind =
    knowledgeKinds.find((option) => option === params.get("view")) ??
    "documents"

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <H3>Vector database and knowledge</H3>
        <AddMenu />
      </div>
      <Tabs
        className="gap-4"
        value={kind}
        onValueChange={(next) => {
          setSearch("")
          setParams(next === "documents" ? {} : { view: next }, {
            replace: true,
          })
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <TabsList aria-label="Kind of knowledge">
            {knowledgeKinds.map((option) => (
              <TabsTrigger key={option} value={option} className="px-3">
                {capitalize(kindLabels[option])}s
              </TabsTrigger>
            ))}
          </TabsList>
          <SearchField
            label={`Search ${kindLabels[kind]}s`}
            value={search}
            onChange={setSearch}
          />
        </div>
        {knowledgeKinds.map((option) => (
          <TabsContent key={option} value={option}>
            <KnowledgeTable
              kind={option}
              search={search}
              onClearSearch={() => setSearch("")}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}
