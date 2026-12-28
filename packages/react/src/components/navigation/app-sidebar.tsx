import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react"
import { flushSync } from "react-dom"
import { CaretLineLeftIcon, CaretLineRightIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"
import { Badge } from "../ui/badge"
import { Button } from "../ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../ui/sheet"
import { Skeleton } from "../ui/skeleton"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarSeparator,
  useSidebar,
} from "../ui/sidebar"
import { SidebarArmedContext } from "./sidebar-armed"
import type { SidebarIcon } from "./sidebar-nav-item"
import { usePeek } from "./use-peek"

export interface AppSidebarSection {
  id: string
  /** Una palabra corta, debajo del icono. */
  label: string
  /** Su nombre completo, arriba de la segunda barra. Por defecto, `label`. */
  title?: string
  icon: SidebarIcon
  /** Es donde estás. */
  active?: boolean
  /** Lo que espera respuesta, junto al icono. */
  badge?: string
  /** Sus páginas, en `SidebarGroup`: salen en la segunda barra al pasar por la sección. Sin ellas no tiene. */
  pages?: ReactNode
  /** Ir a la sección. Si tiene páginas, la app deja además la segunda barra fijada (`open` de `AppShell`). */
  onSelect: () => void
}

export interface AppSidebarLabels {
  sections: string
  /** El botón de la segunda barra cuando está suelta. */
  pin: string
  /** Y cuando está fijada. */
  collapse: string
  /** Solo para el lector de pantalla, en el móvil. */
  menu: string
  menuHint: string
}

export const DEFAULT_APP_SIDEBAR_LABELS: AppSidebarLabels = {
  sections: "Secciones",
  pin: "Fijar la lista",
  collapse: "Dejar de fijar la lista",
  menu: "Menú",
  menuHint: "Las secciones y las páginas de la que está abierta.",
}

export interface AppSidebarProps {
  /** Arriba del todo: `WorkspaceSwitcher`, con el logo de la organización. */
  workspace?: ReactNode
  /** La primera barra, en grupos separados por una línea: lo común y, debajo, lo de este cliente. */
  sections: AppSidebarSection[][]
  /** Al pie de la primera barra: Ajustes. */
  footerSections?: AppSidebarSection[]
  /** Todavía no se sabe qué secciones tiene: siluetas en su sitio, y en el de lo que no se le dé. */
  loading?: boolean
  /** Al pie del todo: `UserMenu`. */
  account?: ReactNode
  /** El nombre de la sección abierta, si no es el suyo. */
  title?: string
  /** Las páginas de la sección abierta, si no van en su `pages`. */
  children?: ReactNode
  /** Al pie de la segunda barra: `QuotaCard`. */
  footer?: ReactNode
  /** Clave con la que se recuerda por dónde iba la lista de la sección abierta. Por defecto, su `id`. */
  scrollKey?: string
  labels?: Partial<AppSidebarLabels>
}

/** Una sección mientras carga, con el alto de una de verdad. */
const SectionSkeleton = () => (
  <div className="flex flex-col items-center gap-1 py-0.5">
    <Skeleton className="m-1.5 size-5 bg-sidebar-accent" />
    <div className="flex h-4 items-center">
      <Skeleton className="h-3 w-12 bg-sidebar-accent" />
    </div>
  </div>
)

const PagesSkeleton = () => (
  <SidebarGroup>
    {Array.from({ length: 6 }, (_, i) => (
      <SidebarMenuSkeleton key={i} showIcon />
    ))}
  </SidebarGroup>
)

interface PageList {
  id: string
  title?: string
  pages: ReactNode
  scrollKey: string
}

// La app vuelve a montar la barra en cada página: sin esto, la lista saltaría arriba al pulsar un enlace.
const scrollPositions = new Map<string, number>()

/** Las páginas de una sección. La que no se ve sigue montada, con lo que hubiera escrito en su buscador. */
function SectionPages({ list, visible }: { list: PageList; visible: boolean }) {
  const { scrollKey } = list
  const restoreScroll = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) el.scrollTop = scrollPositions.get(scrollKey) ?? 0
    },
    [scrollKey],
  )
  return (
    <SidebarContent
      ref={restoreScroll}
      role="navigation"
      aria-label={list.title}
      data-visible={visible}
      className={cn("scroll-fade-y scroll-fade-6 absolute inset-0 gap-0", !visible && "invisible")}
      onScroll={(e) => scrollPositions.set(scrollKey, e.currentTarget.scrollTop)}
    >
      {list.pages}
    </SidebarContent>
  )
}

/**
 * Las dos barras de la izquierda, como el bloque `sidebar-09` de shadcn: las secciones, con su nombre siempre a la vista,
 * y las páginas de cada una. Fijada (`open` de `AppShell`), la segunda hace sitio y enseña las de la sección abierta.
 * Suelta, sale encima de la página al pasar por una sección. En el móvil salen las dos en un panel.
 */
export function AppSidebar({
  workspace,
  sections,
  footerSections = [],
  loading = false,
  account,
  title,
  children,
  footer,
  scrollKey,
  labels,
}: AppSidebarProps) {
  const l = { ...DEFAULT_APP_SIDEBAR_LABELS, ...labels }
  const { isMobile, open, openMobile, setOpenMobile, toggleSidebar } = useSidebar()
  const root = useRef<HTMLDivElement>(null)
  const pagesBar = useRef<HTMLDivElement>(null)
  const pagesId = useId()
  const { peek, setPeek, barsProps, sectionProps, listProps } = usePeek(root)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => setArmed(!!root.current?.contains(e.target as Node))
    document.addEventListener("mousedown", onMouseDown)
    return () => document.removeEventListener("mousedown", onMouseDown)
  }, [])

  const all = [...sections.flat(), ...footerSections]
  const current = all.find((s) => s.active)
  const own: PageList = {
    id: current?.id ?? "",
    title: title ?? current?.title ?? current?.label,
    pages: loading ? open && <PagesSkeleton /> : children || current?.pages,
    scrollKey: scrollKey ?? current?.id ?? "default",
  }
  const hasPages = !!own.pages
  const hasList = (s: AppSidebarSection) => (s === current ? hasPages : !!s.pages)
  const pinned = open && hasPages
  const passing = isMobile ? undefined : all.find((s) => s.id === peek && hasList(s))
  const shown: PageList | undefined =
    passing && passing !== current
      ? { id: passing.id, title: passing.title ?? passing.label, pages: passing.pages, scrollKey: passing.id }
      : passing || pinned || isMobile
        ? own
        : undefined
  const state = !shown ? "closed" : pinned || isMobile ? "pinned" : "floating"
  const lists = (shown && shown !== own ? [own, shown] : [own]).filter((list) => list.pages)

  /** Que el foco no se quede en una lista que ya no está. */
  const focusSection = () =>
    root.current?.querySelector<HTMLElement>(`[aria-controls="${pagesId}"][aria-expanded=true]`)?.focus()

  // En el móvil, ir a una sección sin segunda barra ya es haber llegado: el panel se cierra.
  const picked = useRef(false)
  useEffect(() => {
    if (picked.current && isMobile && !hasPages) setOpenMobile(false)
    picked.current = false
  })

  const menu = (entries: AppSidebarSection[]) => (
    <SidebarMenu>
      {entries.map((section) => {
        const { id, label, icon: Icon, active = false, badge, onSelect } = section
        const list = hasList(section)
        return (
          <SidebarMenuItem key={id} {...sectionProps(list ? id : null)}>
            <SidebarMenuButton
              type="button"
              isActive={active}
              aria-current={active ? "true" : undefined}
              aria-controls={list && !isMobile ? pagesId : undefined}
              aria-expanded={list && !isMobile ? shown?.id === id : undefined}
              onClick={() => {
                picked.current = true
                onSelect()
              }}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" || !list || isMobile) return
                flushSync(() => setPeek(id))
                pagesBar.current?.querySelector<HTMLElement>("[data-visible=true] :is(a, button, input)")?.focus()
              }}
              // El icono con su nombre debajo. El fondo va solo detrás del icono, y lo elegido lleva el nombre en negrita. Con su
              // lista a la vista, la sección sigue marcada.
              className={cn(
                "h-auto flex-col gap-1 bg-transparent! px-0 py-0.5 text-xs aria-expanded:text-sidebar-accent-foreground data-active:font-semibold",
                "[&>svg]:box-content [&>svg]:size-5 [&>svg]:rounded-lg [&>svg]:p-1.5",
                "hover:[&>svg]:bg-sidebar-accent active:[&>svg]:bg-sidebar-accent aria-expanded:[&>svg]:bg-sidebar-accent data-active:[&>svg]:bg-sidebar-accent",
              )}
            >
              <Icon />
              <span className="max-w-full">{label}</span>
            </SidebarMenuButton>
            {badge && <Badge className="pointer-events-none absolute top-1 left-1/2 ml-1.5 min-w-5 px-1 tabular-nums">{badge}</Badge>}
          </SidebarMenuItem>
        )
      })}
    </SidebarMenu>
  )

  const sectionsBar = (
    <Sidebar
      collapsible="none"
      role="navigation"
      aria-label={l.sections}
      aria-busy={loading || undefined}
      className="relative z-20 w-20 shrink-0"
    >
      {(workspace || loading) && (
        <SidebarHeader className="h-14 shrink-0 items-center justify-center">
          {workspace || <Skeleton className="size-8 bg-sidebar-accent" />}
        </SidebarHeader>
      )}
      <SidebarContent className="gap-0">
        {loading ? (
          <SidebarGroup className="gap-1 px-0.5 py-1.5">
            {Array.from({ length: 6 }, (_, i) => (
              <SectionSkeleton key={i} />
            ))}
          </SidebarGroup>
        ) : (
          sections.map((entries, i) => (
            <div key={i} className="contents">
              {i > 0 && entries.length > 0 && <SidebarSeparator className="mx-6 data-horizontal:w-auto" />}
              {entries.length > 0 && <SidebarGroup className="px-0.5 py-1.5">{menu(entries)}</SidebarGroup>}
            </div>
          ))
        )}
      </SidebarContent>
      <SidebarFooter className="items-center px-0.5">
        {loading ? <SectionSkeleton /> : menu(footerSections)}
        {account || (loading && <Skeleton className="size-8 rounded-full bg-sidebar-accent" />)}
      </SidebarFooter>
    </Sidebar>
  )

  const PinIcon = pinned ? CaretLineLeftIcon : CaretLineRightIcon
  const pinLabel = pinned ? l.collapse : l.pin
  const bars = (
    <>
      {sectionsBar}
      {(isMobile || all.some(hasList) || hasPages) && (
        <Sidebar
          collapsible="none"
          id={pagesId}
          ref={pagesBar}
          data-slot="app-sidebar-pages"
          data-state={state}
          {...listProps}
          onClick={(e) => {
            // Ir a una página desde la lista suelta es haber llegado.
            if (state === "floating" && (e.target as HTMLElement).closest("a")) setPeek(null)
          }}
          className={cn(
            "border-l border-sidebar-border",
            isMobile ? "w-auto min-w-0 flex-1" : "absolute inset-y-0 left-20 w-60",
            // Cerrada no se puede llegar a sus enlaces con el teclado. Se ve hasta que la página ha ocupado su sitio.
            state === "closed" && "invisible transition-[visibility] duration-200",
            state === "floating" &&
              "animate-in rounded-r-2xl border-r shadow-xl duration-[120ms] ease-enter fade-in slide-in-from-left-1",
          )}
        >
          <SidebarHeader className="h-14 shrink-0 flex-row items-center justify-between pl-5">
            {loading ? (
              <Skeleton className="h-4 w-28 bg-sidebar-accent" />
            ) : (
              <h2 className="truncate text-base font-medium text-foreground">{(shown ?? own).title}</h2>
            )}
            {!isMobile && !loading && hasPages && (
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={pinLabel}
                title={pinLabel}
                onClick={(e) => {
                  if (pinned) {
                    // Con el teclado (`detail` 0), el foco vuelve a la sección.
                    if (e.detail === 0) focusSection()
                    setPeek(null)
                  }
                  toggleSidebar()
                }}
              >
                <PinIcon />
              </Button>
            )}
          </SidebarHeader>
          <div className="relative min-h-0 flex-1">
            <SidebarArmedContext.Provider value={armed}>
              {lists.map((list) => (
                <SectionPages key={list.id} list={list} visible={list === (shown ?? own)} />
              ))}
            </SidebarArmedContext.Provider>
          </div>
          {footer && <SidebarFooter>{footer}</SidebarFooter>}
        </Sidebar>
      )}
    </>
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
          <div className="flex min-h-0 flex-1">{bars}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <div
      ref={root}
      data-slot="app-sidebar"
      {...barsProps}
      onKeyDown={(e) => {
        const from = e.target as Node
        if (e.key !== "Escape" || peek === null || !root.current?.contains(from)) return
        if (pagesBar.current?.contains(from)) focusSection()
        setPeek(null)
      }}
      className={cn(
        // El sitio que ocupa se abre y se cierra como en el `Sidebar` original.
        "relative z-10 h-full shrink-0 transition-[width] duration-200 ease-linear max-md:hidden",
        pinned ? "w-80" : "w-20",
        // Al soltarla, la página la va tapando. Mientras se enseña una lista no se recorta nada.
        peek === null && "overflow-hidden",
      )}
    >
      {bars}
    </div>
  )
}
