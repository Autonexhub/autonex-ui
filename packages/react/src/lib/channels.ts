import { FacebookLogo, Globe, InstagramLogo, PencilSimple, Phone, WhatsappLogo, type Icon } from "@phosphor-icons/react"

export type ChannelType = "voice" | "web" | "whatsapp" | "instagram" | "facebook" | "manual"

/** Cada canal con su nombre, su color y su icono: los mismos en las etiquetas y en las gráficas. */
export const CHANNELS: Record<ChannelType, { label: string; color: string; icon: Icon }> = {
  voice: { label: "Teléfono", color: "var(--chart-1)", icon: Phone },
  whatsapp: { label: "WhatsApp", color: "var(--chart-2)", icon: WhatsappLogo },
  web: { label: "Web", color: "var(--chart-3)", icon: Globe },
  instagram: { label: "Instagram", color: "var(--chart-4)", icon: InstagramLogo },
  facebook: { label: "Facebook", color: "var(--chart-5)", icon: FacebookLogo },
  manual: { label: "Manual", color: "var(--muted-foreground)", icon: PencilSimple },
}
