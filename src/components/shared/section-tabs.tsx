import { useEffect, useRef, type ReactNode } from "react"

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

/** Underlined tabs across the top of a page. Put `TabsContent`s inside. */
export function SectionTabs({
  label,
  tabs,
  value,
  onChange,
  children,
}: {
  label: string
  tabs: readonly { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  children: ReactNode
}) {
  const listRef = useRef<HTMLDivElement>(null)

  // On narrow screens the open tab can start out of view.
  useEffect(() => {
    listRef.current
      ?.querySelector("[aria-selected=true]")
      ?.scrollIntoView({ block: "nearest", inline: "center" })
  }, [value])

  return (
    <Tabs className="gap-6" value={value} onValueChange={onChange}>
      {/* Scrolls sideways on narrow screens. */}
      <div ref={listRef} className="overflow-x-auto border-b">
        <TabsList variant="line" aria-label={label} className="gap-4 px-0">
          {tabs.map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="after:bg-primary group-data-horizontal/tabs:after:-bottom-[3px]"
            >
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {children}
    </Tabs>
  )
}
