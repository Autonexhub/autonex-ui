import type { ReactNode } from "react"
import { BirdIcon } from "@phosphor-icons/react"
import { defaultRenderLink, type RenderLink } from "../../lib/render-link"
import { cn } from "../../lib/utils"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../ui/breadcrumb"
import { Button } from "../ui/button"
import { Separator } from "../ui/separator"
import { SidebarInset, SidebarProvider, SidebarTrigger, useSidebar } from "../ui/sidebar"

export interface AppShellLabels {
  toggleSidebar: string
  assistant: string
}

export const DEFAULT_APP_SHELL_LABELS: AppShellLabels = {
  toggleSidebar: "Mostrar u ocultar el menú",
  assistant: "Rambo IA",
}

export interface AppShellProps {
  /** La página. Se desplaza dentro de su tarjeta. */
  children: ReactNode
  /** Las dos barras (`AppSidebar`). */
  sidebar?: ReactNode
  /** Rambo (`AssistantSidePanel`), a la derecha. En el móvil no sale. */
  assistantPanel?: ReactNode
  /** Dentro de la tarjeta de la página, por encima (p. ej. el panel de Comentarios). */
  cardOverlay?: ReactNode
  /** Fuera de la tarjeta: buscador, ventanas… */
  overlays?: ReactNode

  /** La segunda barra está abierta. Sin esto, lo lleva `AppShell`. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Hay una barra de aviso de 40 px arriba («Estás viendo como…»). */
  impersonating?: boolean

  /** El primer tramo de la miga: `WorkspaceSwitcher`. En una pantalla estrecha no sale. */
  workspace?: ReactNode
  /** Después, la sección, la página y, en una ficha, su nombre. La sección puede ser un selector, como el de agente. */
  sectionLabel?: ReactNode
  pageLabel?: string
  /** La lista a la que se vuelve desde una ficha. */
  pageHref?: string
  entityLabel?: string
  renderLink?: RenderLink

  /** A la derecha de la cabecera, antes de Rambo: buscar, probar, publicar. */
  actions?: ReactNode
  /** Botón de Rambo. Con el panel abierto no sale: se cierra desde el propio panel. */
  showAssistantButton?: boolean
  assistantPanelOpen?: boolean
  onAssistantClick?: () => void

  labels?: Partial<AppShellLabels>
  className?: string
}

/** Abre la segunda barra. En escritorio solo sale si está plegada, y si la sección tiene una. */
function OpenPages({ label }: { label: string }) {
  const { isMobile, open } = useSidebar()
  if (open && !isMobile) return null
  return (
    <SidebarTrigger
      className="-ml-1 md:hidden md:group-has-data-pages/sidebar-wrapper:inline-flex"
      aria-label={label}
      title={label}
    />
  )
}

/**
 * El armazón de la app, sobre el `Sidebar` original: las dos barras y Rambo se apoyan en el gris, y la página es la única
 * tarjeta blanca, con la miga y sus acciones arriba. No sabe de rutas ni de permisos.
 */
export function AppShell({
  children,
  sidebar,
  assistantPanel,
  cardOverlay,
  overlays,
  open,
  onOpenChange,
  impersonating = false,
  workspace,
  sectionLabel,
  pageLabel,
  pageHref,
  entityLabel,
  renderLink = defaultRenderLink,
  actions,
  showAssistantButton = false,
  assistantPanelOpen = false,
  onAssistantClick,
  labels,
  className,
}: AppShellProps) {
  const l = { ...DEFAULT_APP_SHELL_LABELS, ...labels }
  const showPanel = assistantPanelOpen && !!assistantPanel
  // En una pantalla estrecha solo cabe un tramo: el último o, si la sección es un selector (el agente), ese.
  const wide = "hidden @xl/header:block"
  const pickable = !!sectionLabel && typeof sectionLabel !== "string"
  const here = entityLabel ?? pageLabel ?? sectionLabel

  return (
    <SidebarProvider
      open={open}
      onOpenChange={onOpenChange}
      className={cn("h-svh overflow-hidden bg-sidebar", impersonating && "pt-10", className)}
    >
      {sidebar}
      <SidebarInset data-shell-panel-host="" className="m-2 min-w-0 overflow-hidden rounded-2xl ring-1 ring-sidebar-border md:ml-0">
        <header className="@container/header flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <OpenPages label={l.toggleSidebar} />
          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
              {workspace && (
                <>
                  <BreadcrumbItem className="-mr-2 -ml-2 hidden min-w-0 shrink-0 @xl/header:block">{workspace}</BreadcrumbItem>
                  {here && <BreadcrumbSeparator className="hidden @xl/header:block" />}
                </>
              )}
              {sectionLabel && here !== sectionLabel && (
                <>
                  <BreadcrumbItem className={cn("shrink-0", pickable ? "-mx-2" : wide)}>{sectionLabel}</BreadcrumbItem>
                  <BreadcrumbSeparator className={wide} />
                </>
              )}
              {pageLabel && entityLabel && (
                <>
                  <BreadcrumbItem className="shrink-0">
                    {pageHref ? (
                      <BreadcrumbLink asChild>
                        {renderLink({ href: pageHref, className: "", children: pageLabel })}
                      </BreadcrumbLink>
                    ) : (
                      pageLabel
                    )}
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                </>
              )}
              {here && (
                <BreadcrumbItem className={cn("min-w-0", pickable && !entityLabel && wide)}>
                  <BreadcrumbPage className="truncate">{here}</BreadcrumbPage>
                </BreadcrumbItem>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {actions}
          {showAssistantButton && !showPanel && (
            <Button variant="outline" size="sm" onClick={onAssistantClick}>
              <BirdIcon data-icon="inline-start" className="text-ai" />
              {l.assistant}
            </Button>
          )}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {cardOverlay}
      </SidebarInset>
      {showPanel && (
        <div className="hidden w-96 shrink-0 animate-in duration-200 fade-in slide-in-from-right-4 md:block">
          {assistantPanel}
        </div>
      )}
      {overlays}
    </SidebarProvider>
  )
}
