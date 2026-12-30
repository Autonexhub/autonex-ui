import type { ReactNode } from "react"
import { BirdIcon, EyeIcon } from "@phosphor-icons/react"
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
import { ShellScreen } from "./shell-screen"

export interface AppShellLabels {
  /** El botón que abre las barras en el móvil. */
  toggleSidebar: string
  /** La miga, para quien usa lector de pantalla. */
  breadcrumb: string
  assistant: string
  /** La barra de arriba, al ver el panel de otra organización. */
  viewing: (name: string) => string
  exitViewing: string
}

export const DEFAULT_APP_SHELL_LABELS: AppShellLabels = {
  toggleSidebar: "Mostrar u ocultar el menú",
  breadcrumb: "Dónde estás",
  assistant: "Asistente",
  viewing: (name) => `Estás viendo el panel de ${name}`,
  exitViewing: "Salir",
}

export interface AppShellViewing {
  /** De quién es el panel que se está viendo. */
  name: string
  onExit: () => void
  /** Saliendo: el botón espera. */
  exiting?: boolean
}

export interface AppShellProps {
  /** La página. Se desplaza dentro de su tarjeta. */
  children: ReactNode
  /**
   * La dirección de la pantalla (`location.pathname`). Al cambiar de pantalla se vuelve arriba. Las que están dentro de
   * una página del menú (`pageHref`), como una ficha o un editor, entran subiendo sobre ella y se van al volver.
   */
  path?: string
  /** Las dos barras (`AppSidebar`). */
  sidebar?: ReactNode
  /** Rambo (`AssistantSidePanel`), a la derecha. En el móvil no sale. */
  assistantPanel?: ReactNode
  /** Dentro de la tarjeta de la página, por encima (p. ej. el panel de Comentarios). */
  cardOverlay?: ReactNode
  /** Fuera de la tarjeta: buscador, ventanas… */
  overlays?: ReactNode

  /**
   * La segunda barra está fijada y la página le hace sitio. La app lo guarda: quien la suelta la encuentra suelta al
   * volver. Sin esto, lo lleva `AppShell`.
   */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Se está viendo el panel de otra organización: lo dice una barra arriba, con «Salir». Con `true` solo se le hace sitio. */
  impersonating?: boolean | AppShellViewing

  /** La miga: la sección, la página y, en una ficha, su nombre. La sección puede ser un selector, como el de agente. */
  sectionLabel?: ReactNode
  pageLabel?: string
  /** La dirección de la página del menú: a ella se vuelve desde una ficha. */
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

/**
 * El armazón de la app, sobre el `Sidebar` original: las dos barras y Rambo se apoyan en el gris, y la página es la única
 * tarjeta blanca, con la miga y sus acciones arriba. No sabe de rutas ni de permisos.
 */
export function AppShell({
  children,
  path,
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
  actions,
  showAssistantButton = false,
  assistantPanelOpen = false,
  onAssistantClick,
  labels,
  className,
}: AppShellProps) {
  const l = { ...DEFAULT_APP_SHELL_LABELS, ...labels }
  const showPanel = assistantPanelOpen && !!assistantPanel
  const viewing = typeof impersonating === "object" && impersonating
  // En una pantalla estrecha solo cabe un tramo: el último o, si la sección es un selector (el agente), ese.
  const wide = "hidden @xl/header:block"
  const pickable = !!sectionLabel && typeof sectionLabel !== "string"
  const here = entityLabel ?? pageLabel ?? sectionLabel

  return (
    <SidebarProvider
      open={open}
      onOpenChange={onOpenChange}
      className={cn("relative h-svh overflow-hidden bg-sidebar", impersonating && "pt-10", className)}
    >
      {viewing && (
        <div className="absolute inset-x-0 top-0 flex h-10 items-center justify-center gap-3 bg-warning-soft px-4">
          <div className="flex min-w-0 items-center gap-2 text-sm text-warning">
            <EyeIcon weight="fill" className="size-4 shrink-0" />
            <p role="status" className="truncate">
              {l.viewing(viewing.name)}
            </p>
          </div>
          <Button variant="outline" size="xs" onClick={viewing.onExit} disabled={viewing.exiting}>
            {l.exitViewing}
          </Button>
        </div>
      )}
      {sidebar}
      {/* `isolate`: lo que la página ponga por encima de lo suyo (casillas, columnas fijas) no tapa la barra suelta. */}
      <SidebarInset
        data-shell-panel-host=""
        className="isolate m-2 min-w-0 overflow-hidden rounded-2xl ring-1 ring-sidebar-border md:ml-0"
      >
        <header className="@container/header flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1 md:hidden" label={l.toggleSidebar} title={l.toggleSidebar} />
          <Breadcrumb aria-label={l.breadcrumb} className="min-w-0 flex-1">
            <BreadcrumbList className="flex-nowrap">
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
        <ShellScreen path={path} page={pageHref}>
          {children}
        </ShellScreen>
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
