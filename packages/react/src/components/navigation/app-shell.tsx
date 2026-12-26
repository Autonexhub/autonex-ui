import type { ReactNode } from "react"
import { BirdIcon, MegaphoneIcon } from "@phosphor-icons/react"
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
import { SidebarInset, SidebarProvider, SidebarTrigger } from "../ui/sidebar"

export interface AppShellLabels {
  toggleSidebar: string
  feedback: string
  assistant: string
}

export const DEFAULT_APP_SHELL_LABELS: AppShellLabels = {
  toggleSidebar: "Mostrar u ocultar el menú",
  feedback: "Comentarios",
  assistant: "Rambo IA",
}

export interface AppShellProps {
  /** La página. Se desplaza dentro de su tarjeta. */
  children: ReactNode
  /** La barra de iconos (`RealmRail`). */
  rail?: ReactNode
  /** La lista de módulos (`SidebarShell`). */
  sidebar?: ReactNode
  /** Rambo (`AssistantSidePanel`), a la derecha. En el móvil no sale. */
  assistantPanel?: ReactNode
  /** Dentro de la tarjeta de la página, por encima (p. ej. el panel de Comentarios). */
  cardOverlay?: ReactNode
  /** Fuera de la tarjeta: buscador, ventanas… */
  overlays?: ReactNode

  /** La lista de módulos está abierta. Sin esto, lo lleva `AppShell`. */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Hay una barra de aviso de 40 px arriba («Estás viendo como…»). */
  impersonating?: boolean

  /** La miga: área, página y, en una ficha, su nombre. */
  sectionLabel?: string
  pageLabel?: string
  /** La lista a la que se vuelve desde una ficha. */
  pageHref?: string
  entityLabel?: string
  renderLink?: RenderLink

  /** Botón «Comentarios»; sin esto no sale. */
  onFeedback?: () => void
  /** Botón de Rambo. */
  showAssistantButton?: boolean
  assistantPanelOpen?: boolean
  onAssistantClick?: () => void

  labels?: Partial<AppShellLabels>
  className?: string
}

/**
 * El armazón de la app, sobre el `Sidebar` original: a la izquierda la barra de iconos y la lista de módulos, la página
 * en su tarjeta con la miga arriba y, si se abre, Rambo a la derecha. No sabe de rutas ni de permisos.
 */
export function AppShell({
  children,
  rail,
  sidebar,
  assistantPanel,
  cardOverlay,
  overlays,
  open,
  onOpenChange,
  impersonating = false,
  sectionLabel,
  pageLabel,
  pageHref,
  entityLabel,
  renderLink = defaultRenderLink,
  onFeedback,
  showAssistantButton = false,
  assistantPanelOpen = false,
  onAssistantClick,
  labels,
  className,
}: AppShellProps) {
  const l = { ...DEFAULT_APP_SHELL_LABELS, ...labels }
  const showPanel = assistantPanelOpen && !!assistantPanel
  const here = entityLabel ?? pageLabel ?? sectionLabel

  return (
    <SidebarProvider
      open={open}
      onOpenChange={onOpenChange}
      className={cn("h-svh overflow-hidden bg-sidebar", impersonating && "pt-10", className)}
    >
      {rail}
      {sidebar}
      <SidebarInset data-shell-panel-host="" className="m-2 min-w-0 overflow-hidden rounded-2xl shadow-elev ring-1 ring-border md:ml-0 dark:shadow-none">
        <header className="@container/header flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" aria-label={l.toggleSidebar} />
          <Separator orientation="vertical" className="mr-2 data-vertical:h-4 data-vertical:self-auto" />
          <Breadcrumb className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
              {sectionLabel && here !== sectionLabel && (
                <>
                  <BreadcrumbItem className="hidden shrink-0 @xl/header:block">{sectionLabel}</BreadcrumbItem>
                  <BreadcrumbSeparator className="hidden @xl/header:block" />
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
                <BreadcrumbItem className="min-w-0">
                  <BreadcrumbPage className="truncate">{here}</BreadcrumbPage>
                </BreadcrumbItem>
              )}
            </BreadcrumbList>
          </Breadcrumb>
          {onFeedback && (
            <Button variant="ghost" size="sm" onClick={onFeedback} aria-label={l.feedback}>
              <MegaphoneIcon data-icon="inline-start" />
              <span className="hidden @md/header:inline">{l.feedback}</span>
            </Button>
          )}
          {showAssistantButton && (
            <Button variant="outline" size="sm" onClick={onAssistantClick} aria-pressed={showPanel}>
              <BirdIcon data-icon="inline-start" className="text-ai" />
              {l.assistant}
            </Button>
          )}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {cardOverlay}
      </SidebarInset>
      {showPanel && (
        <div className="hidden w-102 shrink-0 animate-in p-2 pl-0 duration-200 fade-in slide-in-from-right-4 md:block">
          {assistantPanel}
        </div>
      )}
      {overlays}
    </SidebarProvider>
  )
}
