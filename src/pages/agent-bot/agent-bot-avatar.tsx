import { cn } from "cn"
import { BotIcon } from "lucide-react"

import type { AgentBot } from "@/agent-bot/types"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export function AgentBotAvatar({
  agentBot,
  className,
}: {
  agentBot: AgentBot
  /** Sets the size. */
  className: string
}) {
  return (
    <Avatar aria-hidden className={cn("after:hidden", className)}>
      {agentBot.avatarUrl && <AvatarImage src={agentBot.avatarUrl} alt="" />}
      <AvatarFallback className="bg-primary-tint text-primary-strong">
        <BotIcon className="size-1/2" />
      </AvatarFallback>
    </Avatar>
  )
}
