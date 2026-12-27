import { CHANNELS, type ChannelType } from "../../lib/channels"
import { Badge } from "../ui/badge"

export type { ChannelType }

export interface ChannelBadgeProps {
  channel: ChannelType
  /** Sin nombre sale el icono del canal: un punto solo no dice nada. */
  showLabel?: boolean
  className?: string
}

/** Por dónde llega una conversación. El color es el que tiene el canal en las gráficas. */
export function ChannelBadge({ channel, showLabel = true, className }: ChannelBadgeProps) {
  const found = CHANNELS[channel]
  if (!found) return null
  const { label, color, icon: Icon } = found
  if (!showLabel)
    return (
      <Badge variant="secondary" className={className} role="img" aria-label={label} title={label}>
        <Icon style={{ color }} aria-hidden />
      </Badge>
    )
  return (
    <Badge variant="secondary" className={className}>
      <span className="size-1.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden />
      {label}
    </Badge>
  )
}
