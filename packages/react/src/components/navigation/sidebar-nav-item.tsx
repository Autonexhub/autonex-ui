import type { ComponentType, ReactNode } from "react"
import { CaretRightIcon, PushPinIcon, PushPinSlashIcon } from "@phosphor-icons/react"
import { defaultRenderLink, type RenderLink } from "../../lib/render-link"
import { cn } from "../../lib/utils"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible"
import {
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "../ui/sidebar"

/** Un icono de Phosphor (o cualquier componente que pinte un `svg`). */
export type SidebarIcon = ComponentType<{ className?: string }>

export interface SidebarNavItemLabels {
  /** Chincheta cuando el módulo no está marcado. */
  pin: string
  /** Chincheta cuando ya está marcado. */
  unpin: string
  /** La flecha de un módulo con apartados. */
  toggle: string
}

export const DEFAULT_SIDEBAR_NAV_ITEM_LABELS: SidebarNavItemLabels = {
  pin: "Marcar",
  unpin: "Quitar marcador",
  toggle: "Mostrar u ocultar",
}

export interface SidebarNavItemProps {
  href: string
  /** Sin él, su texto se alinea con el del grupo, que ya lleva uno (`SidebarGroupLabel`). */
  icon?: SidebarIcon
  /** Texto ya traducido. */
  label: string
  /** Sus apartados: otros `SidebarNavItem` con `size="sub"`. Se pliegan con una flecha. */
  children?: ReactNode
  /** `sub`: es un apartado de otro módulo. */
  size?: "default" | "sub"
  /** Texto corto a la derecha («Beta», un número). */
  badge?: string
  /** Es la página actual. */
  active?: boolean
  /** Con chincheta al pasar el ratón, para llevarlo a Marcadores. */
  bookmarkable?: boolean
  bookmarked?: boolean
  onToggleBookmark?: () => void
  labels?: Partial<SidebarNavItemLabels>
  renderLink?: RenderLink
}

// Cada chincheta sale solo con su fila: con `showOnHover`, la de un módulo saldría también al pasar por sus apartados.
const PIN_ON_HOVER =
  "md:opacity-0 peer-hover/menu-button:opacity-100 group-hover/menu-sub-item:opacity-100 hover:opacity-100 focus-visible:opacity-100"

/** Una página de la segunda barra. Va dentro de un `SidebarMenu`. */
export function SidebarNavItem({
  href,
  icon: Icon,
  label,
  children,
  size = "default",
  badge,
  active = false,
  bookmarkable = false,
  bookmarked = false,
  onToggleBookmark,
  labels,
  renderLink = defaultRenderLink,
}: SidebarNavItemProps) {
  const l = { ...DEFAULT_SIDEBAR_NAV_ITEM_LABELS, ...labels }
  const isSub = size === "sub"
  const current = active ? "page" : undefined
  const pinLabel = `${bookmarked ? l.unpin : l.pin}: ${label}`
  const link = renderLink({
    href,
    className: "",
    children: (
      <>
        {Icon && <Icon />}
        <span>{label}</span>
      </>
    ),
  })
  const pin = bookmarkable && (
    <SidebarMenuAction
      type="button"
      aria-label={pinLabel}
      aria-pressed={bookmarked}
      title={pinLabel}
      onClick={onToggleBookmark}
      className={cn(PIN_ON_HOVER, isSub && "top-1", children && "right-7")}
    >
      {bookmarked ? <PushPinSlashIcon /> : <PushPinIcon />}
    </SidebarMenuAction>
  )

  if (isSub) {
    return (
      <SidebarMenuSubItem>
        <SidebarMenuSubButton asChild isActive={active} aria-current={current} className={cn(bookmarkable && "pr-8")}>
          {link}
        </SidebarMenuSubButton>
        {pin}
      </SidebarMenuSubItem>
    )
  }

  const item = (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={active}
        aria-current={current}
        // El sitio justo de lo que lleva a la derecha: con el del original, «Base de conocimientos» no cabe.
        className={cn(
          !Icon && "pl-9",
          badge ? "pr-12 max-md:pr-16!" : bookmarkable && "pr-7!",
          bookmarkable && children && "pr-14!",
        )}
      >
        {link}
      </SidebarMenuButton>
      {badge && (
        <SidebarMenuBadge
          className={cn(
            "right-2",
            // Al pasar el ratón, la chincheta ocupa su sitio. En el móvil caben los dos.
            bookmarkable &&
              "max-md:right-8 md:group-focus-within/menu-item:opacity-0 md:group-hover/menu-item:opacity-0",
          )}
        >
          {badge}
        </SidebarMenuBadge>
      )}
      {pin}
      {children && (
        <>
          <CollapsibleTrigger asChild>
            <SidebarMenuAction type="button" aria-label={`${l.toggle}: ${label}`} className="transition-transform duration-200 data-[state=open]:rotate-90">
              <CaretRightIcon />
            </SidebarMenuAction>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>{children}</SidebarMenuSub>
          </CollapsibleContent>
        </>
      )}
    </SidebarMenuItem>
  )
  return children ? (
    <Collapsible asChild defaultOpen>
      {item}
    </Collapsible>
  ) : (
    item
  )
}
