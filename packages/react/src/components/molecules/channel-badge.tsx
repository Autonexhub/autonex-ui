import {
  FacebookLogo,
  Globe,
  InstagramLogo,
  PencilSimple,
  Phone,
  WhatsappLogo,
  type Icon,
} from "@phosphor-icons/react";
import { Badge } from "../ui/badge";
import { cn } from "../../lib/utils";

export type ChannelType = 'voice' | 'web' | 'whatsapp' | 'instagram' | 'facebook' | 'manual';

interface ChannelBadgeProps {
  channel: ChannelType;
  /** With label: colored dot + name. Without label: the channel's icon in the channel color (a dot alone means nothing to users). */
  showLabel?: boolean;
  className?: string;
}

// Badge `secondary` con el punto del color del canal. Sin texto, el icono del canal en su color.
const CHANNEL_CONFIG: Record<ChannelType, { label: string; dotColor: string; iconColor: string; icon: Icon }> = {
  voice: {
    label: 'Teléfono',
    dotColor: 'bg-chart-1', // Blue
    iconColor: 'text-chart-1',
    icon: Phone,
  },
  web: {
    label: 'Web',
    dotColor: 'bg-chart-5', // Coral
    iconColor: 'text-chart-5',
    icon: Globe,
  },
  whatsapp: {
    label: 'WhatsApp',
    dotColor: 'bg-success', // Green
    iconColor: 'text-success',
    icon: WhatsappLogo,
  },
  instagram: {
    label: 'Instagram',
    dotColor: 'bg-chart-3', // Lilac
    iconColor: 'text-chart-3',
    icon: InstagramLogo,
  },
  facebook: {
    label: 'Facebook',
    dotColor: 'bg-chart-4', // Light blue
    iconColor: 'text-chart-4',
    icon: FacebookLogo,
  },
  manual: {
    label: 'Manual',
    dotColor: 'bg-muted-foreground', // Neutral gray
    iconColor: 'text-muted-foreground',
    icon: PencilSimple,
  },
};

export const ChannelBadge = ({
  channel,
  showLabel = true,
  className,
}: ChannelBadgeProps) => {
  const config = CHANNEL_CONFIG[channel];
  if (!config) return null;

  const ChannelIcon = config.icon;

  return (
    <Badge
      variant="secondary"
      className={className}
      {...(!showLabel && { role: 'img', 'aria-label': config.label, title: config.label })}
    >
      {showLabel ? (
        <>
          <span className={cn('size-1.5 shrink-0 rounded-full', config.dotColor)} aria-hidden />
          {config.label}
        </>
      ) : (
        <ChannelIcon className={config.iconColor} aria-hidden />
      )}
    </Badge>
  );
};
