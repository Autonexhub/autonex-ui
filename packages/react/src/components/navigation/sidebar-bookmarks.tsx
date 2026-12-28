import { useEffect, useRef, useState } from "react"
import { BookmarkSimpleIcon, CaretRightIcon, PencilSimpleIcon, PushPinSlashIcon } from "@phosphor-icons/react"
import { defaultRenderLink, type RenderLink } from "../../lib/render-link"
import { SortableList, SortableRow, type SortableLabels } from "../molecules/sortable"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog"
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover"
import { Separator } from "../ui/separator"
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "../ui/sidebar"
import { useSidebarArmed } from "./sidebar-armed"
import type { SidebarIcon } from "./sidebar-nav-item"

/** Un marcador ya resuelto para pintar: texto traducido e icono como componente. */
export interface SidebarBookmarkEntry {
  id: string
  href: string
  label: string
  icon: SidebarIcon
  /** Es la página actual. */
  active?: boolean
}

export interface SidebarBookmarksLabels {
  /** Título de la fila y de la ventana. */
  title: string
  /** Abre la ventana para ordenarlos. */
  manage: string
  unpin: string
  reorderHint: string
  close: string
}

export const DEFAULT_SIDEBAR_BOOKMARKS_LABELS: SidebarBookmarksLabels = {
  title: "Marcadores",
  manage: "Ordenar",
  unpin: "Quitar marcador",
  reorderHint: "Arrastra para reordenar",
  close: "Cerrar",
}

export interface SidebarBookmarksItemProps {
  bookmarks: SidebarBookmarkEntry[]
  onRemove: (id: string) => void
  /** Los ids en su nuevo orden. */
  onReorder: (ids: string[]) => void
  labels?: Partial<SidebarBookmarksLabels>
  /** Lo que se oye al mover uno con el teclado. */
  sortLabels?: Partial<SortableLabels>
  renderLink?: RenderLink
}

/**
 * La fila «Marcadores», la primera de la barra: abre a la derecha los módulos marcados, que ahí se quitan o se ordenan.
 * Se abre al pulsarla o, si lo último que se pulsó fue la propia barra, al pasar el ratón. Sin marcadores no sale.
 */
export function SidebarBookmarksItem({
  bookmarks,
  onRemove,
  onReorder,
  labels,
  sortLabels,
  renderLink = defaultRenderLink,
}: SidebarBookmarksItemProps) {
  const l = { ...DEFAULT_SIDEBAR_BOOKMARKS_LABELS, ...labels }
  const { isMobile } = useSidebar()
  const armed = useSidebarArmed()
  const [open, setOpen] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  if (bookmarks.length === 0) return null

  // El desplegable cuenta como parte de la fila: ir de una a otro no lo cierra.
  const onMouseEnter = () => {
    clearTimeout(timer.current)
    if (armed && !open && !isMobile) timer.current = setTimeout(() => setOpen(true), 120)
  }
  const onMouseLeave = () => {
    clearTimeout(timer.current)
    if (open && !isMobile) timer.current = setTimeout(() => setOpen(false), 150)
  }

  return (
    <>
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
            <Popover open={open} onOpenChange={setOpen}>
              <PopoverTrigger asChild>
                <SidebarMenuButton type="button" className="data-[state=open]:bg-sidebar-accent">
                  <BookmarkSimpleIcon />
                  <span>{l.title}</span>
                  <CaretRightIcon className="ml-auto" />
                </SidebarMenuButton>
              </PopoverTrigger>
              <PopoverContent
                side={isMobile ? "bottom" : "right"}
                align="start"
                className="w-64 gap-2 p-2"
                // El foco, a la lista: si no, iría al primer «Quitar» y se vería sin haber pasado por él.
                onOpenAutoFocus={(e) => {
                  e.preventDefault()
                  ;(e.currentTarget as HTMLElement).focus()
                }}
              >
                <SidebarMenu>
                  {bookmarks.map(({ id, href, label, icon: Icon, active }) => (
                    <SidebarMenuItem key={id}>
                      <SidebarMenuButton asChild isActive={active} aria-current={active ? "page" : undefined}>
                        {renderLink({
                          href,
                          className: "",
                          onClick: () => setOpen(false),
                          children: (
                            <>
                              <Icon />
                              <span>{label}</span>
                            </>
                          ),
                        })}
                      </SidebarMenuButton>
                      <SidebarMenuAction
                        type="button"
                        showOnHover
                        aria-label={`${l.unpin}: ${label}`}
                        title={l.unpin}
                        onClick={() => onRemove(id)}
                      >
                        <PushPinSlashIcon />
                      </SidebarMenuAction>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
                <Separator />
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      type="button"
                      onClick={() => {
                        setOpen(false)
                        setOrdering(true)
                      }}
                    >
                      <PencilSimpleIcon />
                      <span>{l.manage}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </PopoverContent>
            </Popover>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
      <SidebarSeparator className="data-horizontal:w-auto" />

      <Dialog open={ordering} onOpenChange={setOrdering}>
        <DialogContent className="sm:max-w-sm" closeLabel={l.close}>
          <DialogHeader>
            <DialogTitle>{l.title}</DialogTitle>
            <DialogDescription>{l.reorderHint}</DialogDescription>
          </DialogHeader>
          <SortableList ids={bookmarks.map((b) => b.id)} onReorder={onReorder} labels={sortLabels}>
            {bookmarks.map(({ id, label, icon: Icon }) => (
              <SortableRow key={id} id={id} handleLabel={`${l.reorderHint}: ${label}`} className="flex-nowrap gap-2 p-1 hover:bg-muted">
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{label}</span>
              </SortableRow>
            ))}
          </SortableList>
          <DialogFooter showCloseButton closeLabel={l.close} />
        </DialogContent>
      </Dialog>
    </>
  )
}
