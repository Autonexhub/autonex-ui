import { useEffect, useRef, useState, type ReactNode } from "react"
import { PushPinIcon, PushPinSlashIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "../ui/sidebar"
import { AutonexIsotipo } from "./autonex-isotipo"
import type { SidebarIcon } from "./sidebar-nav-item"

export interface RailEntry {
  id: string
  label: string
  icon: SidebarIcon
  /** Es donde estás. */
  active?: boolean
  onSelect: () => void
}

export interface RealmRailProps {
  /** Las áreas (arriba). */
  realms: RailEntry[]
  /** Contextos de trabajo (Admin, Finanzas, DevOps…), tras una línea. */
  contexts?: RailEntry[]
  /** Abajo (Buscar, Rambo IA). */
  footer?: RailEntry[]
  /** Al pie del todo: `UserMenu`. */
  account?: ReactNode
  /** Arriba del todo: `WorkspaceSwitcher`. Sin él, el isotipo de Autonex. */
  brand?: ReactNode
  ariaLabel: string
  /** Fijada con la chincheta: ocupa su sitio y no flota. */
  pinned?: boolean
  /** Sin esto no hay chincheta. */
  onTogglePin?: () => void
  pinLabel?: string
  className?: string
}

/**
 * La barra de iconos de la izquierda, siempre a la vista: al pasar el ratón (o con el teclado) se despliega por encima
 * de la página con el nombre de cada icono, sin empujarla. Con la chincheta se queda abierta. En el móvil no está.
 */
export function RealmRail({
  realms,
  contexts = [],
  footer = [],
  account,
  brand,
  ariaLabel,
  pinned = false,
  onTogglePin,
  pinLabel = pinned ? "Soltar la barra" : "Fijar la barra",
  className,
}: RealmRailProps) {
  const { isMobile } = useSidebar()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  if (isMobile) return null

  // Con un momento de espera, para que no se abra al cruzarla camino de los módulos.
  const hover = (next: boolean, delay: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setHovered(next), delay)
  }
  const expanded = pinned || hovered || focused
  const floating = expanded && !pinned

  const menu = (entries: RailEntry[]) => (
    <SidebarMenu>
      {entries.map(({ id, label, icon: Icon, active = false, onSelect }) => (
        <SidebarMenuItem key={id}>
          {/* La altura y el margen de plegada, para que los iconos no se muevan al desplegar. */}
          <SidebarMenuButton
            type="button"
            isActive={active}
            aria-current={active ? "page" : undefined}
            onClick={onSelect}
            className="h-8 px-2"
          >
            <Icon />
            <span>{label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("relative z-20 h-full shrink-0 text-sidebar-foreground", pinned ? "w-52" : "w-(--sidebar-width-icon)", className)}
      onMouseEnter={() => hover(true, 150)}
      onMouseLeave={() => hover(false, 80)}
      // Con el teclado, o mientras hay abierto un menú suyo (que se pinta fuera de ella).
      onFocus={(e) => setFocused(!e.currentTarget.contains(e.target) || e.target.matches(":focus-visible"))}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
      }}
    >
      <div
        data-collapsible={expanded ? undefined : "icon"}
        className={cn(
          "group absolute inset-y-0 left-0 flex flex-col overflow-hidden bg-sidebar transition-[width,box-shadow,background-color] duration-200 ease-linear",
          expanded ? "w-52" : "w-(--sidebar-width-icon)",
          floating && "rounded-r-2xl bg-background shadow-sm ring-1 ring-sidebar-border",
        )}
      >
        <SidebarHeader className="flex-row items-center gap-1">
          <div className="min-w-0 flex-1">
            {brand ?? (
              <div className="flex size-8 items-center justify-center">
                <AutonexIsotipo className="size-4 text-foreground" />
              </div>
            )}
          </div>
          {expanded && onTogglePin && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onTogglePin}
              aria-label={pinLabel}
              aria-pressed={pinned}
              title={pinLabel}
            >
              {pinned ? <PushPinSlashIcon /> : <PushPinIcon />}
            </Button>
          )}
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>{menu(realms)}</SidebarGroup>
          {contexts.length > 0 && (
            <>
              <SidebarSeparator className="data-horizontal:w-auto" />
              <SidebarGroup>{menu(contexts)}</SidebarGroup>
            </>
          )}
        </SidebarContent>
        <SidebarFooter>
          {footer.length > 0 && menu(footer)}
          {account}
        </SidebarFooter>
      </div>
    </nav>
  )
}
