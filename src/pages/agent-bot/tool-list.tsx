import {
  ArrowRightLeftIcon,
  CalculatorIcon,
  CalendarDaysIcon,
  ClipboardPenIcon,
  ClockIcon,
  CoinsIcon,
  CreditCardIcon,
  DatabaseIcon,
  HeadsetIcon,
  InfoIcon,
  LandmarkIcon,
  MailIcon,
  MapPinIcon,
  ReceiptTextIcon,
  SearchIcon,
  ShieldCheckIcon,
  UserIcon,
  WalletIcon,
  type LucideIcon,
} from "lucide-react"

import {
  agentTools,
  toolGroups,
  type AgentBot,
  type AgentToolId,
} from "@/agent-bot/types"
import { useSwitchTool } from "@/agent-bot/use-agent-bot"
import { IconTile } from "@/components/shared/icon-tile"
import { Switch } from "@/components/ui/switch"

const tileColours = {
  blue: "bg-tile-blue-surface text-tile-blue",
  green: "bg-tile-green-surface text-tile-green",
  orange: "bg-tile-orange-surface text-tile-orange",
  violet: "bg-tile-violet-surface text-tile-violet",
}

/** Only to tell the tools apart at a glance. The colours mean nothing. */
const tiles: Record<
  AgentToolId,
  { icon: LucideIcon; colour: keyof typeof tileColours }
> = {
  database: { icon: DatabaseIcon, colour: "blue" },
  calculator: { icon: CalculatorIcon, colour: "violet" },
  escalation: { icon: HeadsetIcon, colour: "green" },
  transfer: { icon: ArrowRightLeftIcon, colour: "orange" },
  search: { icon: SearchIcon, colour: "green" },
  "working-hours": { icon: ClockIcon, colour: "blue" },
  "branch-locator": { icon: MapPinIcon, colour: "violet" },
  "create-complaint": { icon: ClipboardPenIcon, colour: "green" },
  "card-request": { icon: CreditCardIcon, colour: "blue" },
  "exchange-rate": { icon: CoinsIcon, colour: "orange" },
  "company-information": { icon: InfoIcon, colour: "blue" },
  "account-balance": { icon: WalletIcon, colour: "violet" },
  "complaint-status": { icon: ShieldCheckIcon, colour: "green" },
  appointments: { icon: CalendarDaysIcon, colour: "violet" },
  "recent-transactions": { icon: ReceiptTextIcon, colour: "orange" },
  "account-statement": { icon: MailIcon, colour: "blue" },
  "customer-info": { icon: UserIcon, colour: "green" },
  "new-account": { icon: LandmarkIcon, colour: "violet" },
}

function ToolRow({
  tool: { id, name, summary },
  isOn,
}: {
  tool: (typeof agentTools)[number]
  isOn: boolean
}) {
  const { mutate: switchTool } = useSwitchTool()
  const { icon, colour } = tiles[id]
  const switchId = `tool-${id}`

  return (
    <li className="relative flex items-center gap-4 px-4 py-3 text-sm transition-colors first:rounded-t-xl last:rounded-b-xl hover:bg-accent">
      <IconTile icon={icon} className={`size-11 ${tileColours[colour]}`} />
      <div className="min-w-0 flex-1">
        {/* Covers the row, so that all of it can be pressed. */}
        <label
          htmlFor={switchId}
          className="cursor-pointer font-medium after:absolute after:inset-0"
        >
          {name}
        </label>
        <p id={`${switchId}-summary`} className="text-muted-foreground">
          {summary}
        </p>
      </div>
      <Switch
        id={switchId}
        aria-describedby={`${switchId}-summary`}
        checked={isOn}
        onCheckedChange={(checked) => switchTool({ id, name, isOn: checked })}
      />
    </li>
  )
}

/** Every tool with its switch, which saves at once. */
export function ToolList({ enabledTools }: Pick<AgentBot, "enabledTools">) {
  return (
    <div className="flex flex-col gap-6">
      {toolGroups.map((group) => {
        const tools = agentTools.filter((tool) => tool.group === group)
        const onCount = tools.filter(({ id }) =>
          enabledTools.includes(id)
        ).length

        return (
          <section
            key={group}
            aria-label={group}
            className="flex flex-col gap-2"
          >
            <div className="flex items-baseline justify-between gap-4 text-sm">
              <h5 className="font-medium">{group}</h5>
              <p className="text-muted-foreground tabular-nums">
                {onCount} of {tools.length} on
              </p>
            </div>
            <ul className="divide-y rounded-xl border">
              {tools.map((tool) => (
                <ToolRow
                  key={tool.id}
                  tool={tool}
                  isOn={enabledTools.includes(tool.id)}
                />
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
