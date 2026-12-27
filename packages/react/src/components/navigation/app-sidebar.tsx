import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import { cn } from "../../lib/utils"
import { Badge } from "../ui/badge"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../ui/sheet"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "../ui/sidebar"
import { AutonexIsotipo } from "./autonex-isotipo"
import { SidebarArmedContext } from "./sidebar-armed"
import type { SidebarIcon } from "./sidebar-nav-item"

export interface AppSidebarSection {
  id: string
  label: string
  icon: SidebarIcon
  /** Es donde estás. */
  active?: boolean
  /** Lo que espera respuesta, junto al icono. */
  badge?: string
  onSelect: () => void
}

export interface AppSidebarLabels {
  sections: string
  collapse: string
  /** Solo para el lector de pantalla, en el móvil. */
  menu: string
  menuHint: string
}

export const DEFAULT_APP_SIDEBAR_LABELS: AppSidebarLabels = {
  sections: "Secciones",
  collapse: "Plegar la lista",
  menu: "Menú",
  menuHint: "Las secciones y las páginas de la que está abierta.",
}

export interface AppSidebarProps {
  /** La primera barra, en grupos separados por una línea: lo común y, debajo, lo de este cliente. */
  sections: AppSidebarSection[][]
  /** Al pie de la primera barra: Ajustes. */
  footerSections?: AppSidebarSection[]
  /** Al pie del todo: `UserMenu`. */
  account?: ReactNode
  /** El nombre de la sección, arriba de la segunda barra. */
  title?: string
  /** La segunda barra: las páginas de la sección, en `SidebarGroup`. Sin ella solo hay una barra. */
  children?: ReactNode
  /** Al pie de la segunda barra: `QuotaCard`. */
  footer?: ReactNode
  /** Solo en el móvil, encima de las dos barras: `WorkspaceSwitcher`, que en escritorio va en la cabecera. */
  header?: ReactNode
  /** Clave con la que se recuerda por dónde iba la lista (p. ej. la sección). */
  scrollKey?: string
  labels?: Partial<AppSidebarLabels>
}

// La app vuelve a montar la barra en cada página: sin esto, la lista saltaría arriba al pulsar un enlace.
const scrollPositions = new Map<string, number>()

const RAIL_WIDTH = "6.25rem"
const FULL_WIDTH = "21.25rem"

/**
 * Las dos barras de la izquierda, como el bloque `sidebar-09` de shadcn: las secciones, con su nombre siempre a la vista,
 * y las páginas de la sección abierta. Al plegarse queda la primera. En el móvil salen las dos en un panel.
 */
export function AppSidebar({
  sections,
  footerSections = [],
  account,
  title,
  children,
  footer,
  header,
  scrollKey = "default",
  labels,
}: AppSidebarProps) {
  const l = { ...DEFAULT_APP_SIDEBAR_LABELS, ...labels }
  const { isMobile, openMobile, setOpenMobile } = useSidebar()
  const hasPages = !!children
  const root = useRef<HTMLDivElement>(null)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => setArmed(!!root.current?.contains(e.target as Node))
    document.addEventListener("mousedown", onMouseDown)
    return () => document.removeEventListener("mousedown", onMouseDown)
  }, [])

  // En el móvil, ir a una sección sin segunda barra ya es haber llegado: el panel se cierra.
  const picked = useRef(false)
  useEffect(() => {
    if (picked.current && isMobile && !hasPages) setOpenMobile(false)
    picked.current = false
  })

  const restoreScroll = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) el.scrollTop = scrollPositions.get(scrollKey) ?? 0
    },
    [scrollKey],
  )

  const menu = (entries: AppSidebarSection[]) => (
    <SidebarMenu>
      {entries.map(({ id, label, icon: Icon, active = false, badge, onSelect }) => (
        <SidebarMenuItem key={id}>
          <SidebarMenuButton
            type="button"
            isActive={active}
            aria-current={active ? "true" : undefined}
            onClick={() => {
              picked.current = true
              onSelect()
            }}
            // El icono con su nombre debajo, también con la segunda barra plegada.
            className="h-auto flex-col gap-1 px-0 py-1.5 text-xs group-data-[collapsible=icon]:h-auto! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:px-0! group-data-[collapsible=icon]:py-1.5! [&_svg]:size-5"
          >
            <Icon />
            <span className="max-w-full">{label}</span>
          </SidebarMenuButton>
          {badge && <Badge className="pointer-events-none absolute top-0.5 left-1/2 ml-1.5 min-w-5 px-1 tabular-nums">{badge}</Badge>}
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )

  const bars = (
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <nav aria-label={l.sections} className="flex w-25 shrink-0 flex-col">
        {!isMobile && (
          <SidebarHeader className="h-14 shrink-0 items-center justify-center">
            <AutonexIsotipo className="size-5 text-foreground" />
          </SidebarHeader>
        )}
        <SidebarContent className="gap-0 group-data-[collapsible=icon]:overflow-auto">
          {sections.map((entries, i) => (
            <div key={i} className="contents">
              {i > 0 && entries.length > 0 && <SidebarSeparator className="mx-6 data-horizontal:w-auto" />}
              {entries.length > 0 && <SidebarGroup className="px-0.5 py-1.5">{menu(entries)}</SidebarGroup>}
            </div>
          ))}
        </SidebarContent>
        <SidebarFooter className="items-center px-0.5">
          {menu(footerSections)}
          {account}
        </SidebarFooter>
      </nav>
      {(hasPages || isMobile) && (
        <div
          className={cn(
            "flex w-60 min-w-0 flex-col transition-[visibility] duration-200 max-md:w-auto max-md:flex-1 md:shrink-0",
            // Plegada no se puede llegar a sus enlaces con el teclado.
            "group-data-[collapsible=icon]:invisible",
          )}
        >
          <SidebarHeader className="h-14 shrink-0 flex-row items-center justify-between pl-5">
            <h2 className="truncate text-base font-medium text-foreground">{title}</h2>
            {!isMobile && <SidebarTrigger aria-label={l.collapse} title={l.collapse} />}
          </SidebarHeader>
          <SidebarContent
            ref={restoreScroll}
            role="navigation"
            aria-label={title}
            className="scroll-fade-y scroll-fade-6 gap-0"
            onScroll={(e) => scrollPositions.set(scrollKey, e.currentTarget.scrollTop)}
          >
            <SidebarArmedContext.Provider value={armed}>{children}</SidebarArmedContext.Provider>
          </SidebarContent>
          {footer && <SidebarFooter>{footer}</SidebarFooter>}
        </div>
      )}
    </div>
  )

  // El panel del `Sidebar` original mide 288 px: con dos barras, los nombres no caben.
  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          showCloseButton={false}
          className="gap-0 bg-sidebar text-sidebar-foreground data-[side=left]:w-[min(22rem,92vw)]"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) setOpenMobile(false)
          }}
        >
          <SheetTitle className="sr-only">{l.menu}</SheetTitle>
          <SheetDescription className="sr-only">{l.menuHint}</SheetDescription>
          {header && <div className="shrink-0 border-b p-2">{header}</div>}
          {bars}
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      ref={root}
      data-slot="app-sidebar"
      data-pages={hasPages || undefined}
      className="relative z-10 h-full shrink-0"
      style={
        { "--sidebar-width": hasPages ? FULL_WIDTH : RAIL_WIDTH, "--sidebar-width-icon": RAIL_WIDTH } as CSSProperties
      }
    >
      <Sidebar collapsible="icon" className="absolute h-full border-none!">
        {bars}
      </Sidebar>
    </div>
  )
}
