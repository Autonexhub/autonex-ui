import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ComponentProps, type DOMAttributes, type ReactElement, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  closestCenter,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  pointerWithin,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DndContextProps,
  type DragEndEvent,
  type DragOverEvent,
  type Modifier,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy, type SortingStrategy } from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { DotsSixVerticalIcon } from "@phosphor-icons/react"
import { Slot } from "radix-ui"
import { useReducedMotion } from "../assistant/use-reduced-motion"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { Item, ItemMedia } from "../ui/item"

export interface SortableLabels {
  /** Cómo se mueve con el teclado. */
  instructions: string
  /** Qué es cada cosa que se mueve: «ordenable». */
  kind: string
  picked: string
  dropped: string
  cancelled: string
  /** En qué puesto va: «puesto 2 de 5». Con grupos, detrás del nombre del suyo. */
  place: (place: number, total: number) => string
}

export const DEFAULT_SORTABLE_LABELS: SortableLabels = {
  instructions: "Pulsa espacio para cogerlo, muévelo con las flechas y vuelve a pulsar espacio para soltarlo. Escape lo deja donde estaba.",
  kind: "ordenable",
  picked: "Cogido.",
  dropped: "Soltado.",
  cancelled: "Se queda donde estaba.",
  place: (place, total) => `puesto ${place} de ${total}`,
}

type Id = UniqueIdentifier
type Groups = Record<string, Id[]>

interface GroupsState {
  groups: Groups
  dragged: Id | null
  strategy: SortingStrategy
  /** Lo que va bajo el cursor es una copia, y en su sitio queda el hueco. */
  copied: boolean
  kind: string
}
const GroupsContext = createContext<GroupsState | null>(null)
const useGroups = () => {
  const state = useContext(GroupsContext)
  if (!state) throw new Error("Va dentro de SortableGroups o de SortableList.")
  return state
}

const stay: SortingStrategy = () => null
const upAndDown: Modifier = ({ transform }) => ({ ...transform, x: 0 })
/** Un grupo y una de sus filas pueden llamarse igual. */
const PREFIX = "group:"
const keyOf = (group: string) => PREFIX + group
const groupIn = (id: Id) => (typeof id === "string" && id.startsWith(PREFIX) ? id.slice(PREFIX.length) : undefined)

export interface SortableGroupsProps<G extends string, T extends Id> {
  /** Lo que hay en cada grupo, en su orden. */
  groups: Record<G, T[]>
  /**
   * Se ha soltado en otro sitio: en qué grupo y delante de cuál (`null`, al final). Se queda ahí hasta que cambien los
   * `groups`. Si devuelve una promesa, al acabar vuelve a mandar la página: si no se ha guardado, regresa a su sitio.
   */
  onMove: (id: T, group: G, before: T | null) => unknown
  /** Cómo se llama cada grupo, para quien lo mueve sin ver la pantalla. */
  groupLabel?: (group: G) => string
  /** Lo que va bajo el cursor. Hace falta en un tablero, para que salga de su columna. Sin él se mueve la propia fila. */
  overlay?: (id: T) => ReactNode
  /** El orden lo pone la página (por fecha, por prioridad): arrastrar solo cambia de grupo. */
  fixedOrder?: boolean
  labels?: Partial<SortableLabels>
  children: (groups: Record<G, T[]>, dragged: T | null) => ReactNode
}

/**
 * Con el teclado, lo que se lleva se pega arriba o abajo del todo de su sitio. Por el centro, al pasar una fila mucho más alta,
 * como una abierta, contaría la siguiente.
 */
const closestEdge: CollisionDetection = ({ collisionRect, droppableRects, droppableContainers }) =>
  droppableContainers
    .flatMap((droppableContainer) => {
      const rect = droppableRects.get(droppableContainer.id)
      if (!rect) return []
      const [top, bottom, left] = (["top", "bottom", "left"] as const).map((side) => Math.abs(rect[side] - collisionRect[side]))
      return [{ id: droppableContainer.id, data: { droppableContainer, value: Math.min(top, bottom) + left } }]
    })
    .sort((a, b) => a.data.value - b.data.value)

/**
 * Lo que se arrastra de un grupo a otro, como las incidencias de un tablero o de una lista: mientras se lleva una, las demás
 * le hacen sitio. Con el ratón se coge de cualquier parte; con el dedo, del asa o manteniendo pulsada la tarjeta; con el
 * teclado, espacio la coge, las flechas la llevan y espacio la suelta.
 */
export function SortableGroups<G extends string, T extends Id>({
  groups,
  onMove,
  groupLabel,
  overlay,
  fixedOrder = false,
  labels,
  children,
}: SortableGroupsProps<G, T>) {
  const l = { ...DEFAULT_SORTABLE_LABELS, ...labels }
  const reduced = useReducedMotion()
  const saved = JSON.stringify(groups)
  // Cómo va quedando mientras se arrastra, y hasta que la página lo guarda. En cuanto cambia lo suyo, manda ella.
  const [live, setLive] = useState<{ saved: string; groups: Record<G, T[]> } | null>(null)
  const [dragged, setDragged] = useState<T | null>(null)
  const shown = live?.saved === saved ? live.groups : groups
  const latest = useRef(shown)
  useLayoutEffect(() => {
    latest.current = shown
  })

  const keys = Object.keys(groups) as G[]
  const groupOf = (id: Id): G | undefined => (groupIn(id) as G | undefined) ?? keys.find((group) => latest.current[group].includes(id as T))

  const sensors = useSensors(
    // Con 4 px de margen, un clic sigue abriendo lo que se pulsa.
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    // Con el dedo, manteniendo pulsado: si se mueve antes, lo que hace es desplazar la lista.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    // Intro es para abrir.
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space", "Enter"] } }),
  )

  /** Lo más cercano, dentro del grupo que haya bajo el puntero. Un grupo solo cuenta si no enseña nada. */
  const collisionDetection: CollisionDetection = (args) => {
    const under = pointerWithin(args).find((c) => groupIn(c.id) !== undefined)
    const rows = args.droppableContainers.filter((c) => groupIn(c.id) === undefined)
    const inside = (key: Id) => rows.filter((c) => groupOf(c.id) === groupIn(key))
    const empty = args.droppableContainers.filter((c) => groupIn(c.id) !== undefined && (!under || c.id === under.id) && inside(c.id).length === 0)
    const droppableContainers = [...empty, ...(under ? inside(under.id) : rows)]
    return (args.pointerCoordinates ? closestCenter : closestEdge)({ ...args, droppableContainers })
  }

  // En una ventana, Escape suelta lo que se lleva y no la cierra.
  useEffect(() => {
    if (dragged === null) return
    const hold = (e: KeyboardEvent) => {
      if (e.key === "Escape") e.preventDefault()
    }
    window.addEventListener("keydown", hold, true)
    return () => window.removeEventListener("keydown", hold, true)
  }, [dragged])

  const stop = () => {
    setDragged(null)
    setLive(null)
  }
  const onDragOver = ({ active, over }: DragOverEvent) => {
    const id = active.id as T
    const from = groupOf(id)
    const to = over ? groupOf(over.id) : undefined
    if (!over || !from || !to || from === to) return
    const next = [...shown[to]]
    next.splice(fixedOrder || groupIn(over.id) !== undefined ? next.length : next.indexOf(over.id as T), 0, id)
    setLive({ saved, groups: { ...shown, [from]: shown[from].filter((other) => other !== id), [to]: next } })
  }
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    const id = active.id as T
    const group = groupOf(id)
    if (!over || !group) return stop()
    const ids = shown[group]
    const at = fixedOrder ? ids.indexOf(id) : groupIn(over.id) !== undefined ? ids.length - 1 : ids.indexOf(over.id as T)
    const next = arrayMove(ids, ids.indexOf(id), at)
    if (groups[group].includes(id) && next.indexOf(id) === groups[group].indexOf(id)) return stop()
    const dropped = { saved, groups: { ...shown, [group]: next } }
    setDragged(null)
    setLive(dropped)
    const done = () => setLive((now) => (now === dropped ? null : now))
    const result = onMove(id, group, fixedOrder ? null : (next[at + 1] ?? null))
    if (result instanceof Promise) result.then(done, done)
  }

  /** «En progreso, puesto 1 de 3.» Al entrar en un grupo ya cuenta en él. Si el orden lo pone la página, solo el grupo. */
  const whereIs = (id: Id, over?: Id) => {
    const group = over === undefined ? undefined : groupOf(over)
    if (over === undefined || !group) return ""
    const ids = latest.current[group]
    const total = ids.length + (ids.includes(id as T) ? 0 : 1)
    const place = groupIn(over) !== undefined ? total : ids.indexOf(over as T) + 1
    const text = [groupLabel?.(group), !fixedOrder && l.place(place, total)].filter(Boolean).join(", ")
    return text && ` ${text[0].toUpperCase()}${text.slice(1)}.`
  }
  // Solo se dice cuando cambia.
  const told = useRef("")
  const tell = ({ active, over }: Pick<DragOverEvent, "active" | "over">) => {
    const where = whereIs(active.id, over?.id)
    if (!where || where === told.current) return undefined
    told.current = where
    return where.trim()
  }
  const accessibility: DndContextProps["accessibility"] = {
    screenReaderInstructions: { draggable: l.instructions },
    announcements: {
      onDragStart: ({ active }) => {
        told.current = whereIs(active.id, active.id)
        return l.picked + told.current
      },
      onDragOver: tell,
      // Al pasar de un grupo a otro los dos cambian de alto, y el puesto con ellos.
      onDragMove: tell,
      onDragEnd: ({ active, over }) => l.dropped + whereIs(active.id, over?.id),
      onDragCancel: () => l.cancelled,
    },
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      modifiers={overlay ? undefined : [upAndDown]}
      accessibility={accessibility}
      onDragStart={({ active }) => setDragged(active.id as T)}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={stop}
    >
      <GroupsContext value={{ groups: shown, dragged, strategy: fixedOrder ? stay : verticalListSortingStrategy, copied: Boolean(overlay), kind: l.kind }}>
        {children(shown, dragged)}
      </GroupsContext>
      {overlay &&
        createPortal(
          <DragOverlay className="cursor-grabbing *:shadow-lg" dropAnimation={reduced ? null : undefined}>
            {dragged !== null && overlay(dragged)}
          </DragOverlay>,
          document.body,
        )}
    </DndContext>
  )
}

/** Un grupo: se suelta dentro de lo que lleve, una columna o el cuerpo de una tabla. No pinta nada por su cuenta. */
export function SortableGroup({ id, children }: { id: string; children: ReactElement }) {
  const { groups, dragged, strategy } = useGroups()
  const { setNodeRef } = useDroppable({ id: keyOf(id) })
  const ids = groups[id] ?? []
  return (
    <SortableContext items={ids} strategy={strategy}>
      <Slot.Root ref={setNodeRef} data-drop-target={dragged !== null && ids.includes(dragged) ? "" : undefined}>
        {children}
      </Slot.Root>
    </SortableContext>
  )
}

type Sortable = ReturnType<typeof useSortable>
interface ItemState extends Pick<Sortable, "attributes" | "setActivatorNodeRef"> {
  /** Lo que la coge: el ratón, el dedo y el teclado. dnd-kit lo da sin tipo. */
  grab?: Pick<DOMAttributes<HTMLElement>, "onPointerDown" | "onKeyDown" | "onTouchStart">
  setHandle: (there: boolean) => void
}
const ItemContext = createContext<ItemState | null>(null)

/** Donde se escribe o se elige, el ratón no arrastra. */
const WRITING = "input, textarea, select, [contenteditable=true]"

/**
 * Lo que se arrastra: una tarjeta, una fila. No pinta nada por su cuenta. Si lleva dentro un `SortableHandle`, con el dedo y
 * con el teclado se mueve desde él; si no, desde la propia tarjeta.
 */
export function SortableItem({ id, disabled = false, children }: { id: Id; disabled?: boolean; children: ReactElement }) {
  const { copied, kind } = useGroups()
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id,
    disabled,
    attributes: { roleDescription: kind },
  })
  const [handle, setHandle] = useState(false)
  const whole = !handle && !disabled
  const grab = listeners as ItemState["grab"]
  return (
    <ItemContext value={{ attributes, grab, setActivatorNodeRef, setHandle }}>
      <Slot.Root
        ref={(node: HTMLElement | null) => {
          setNodeRef(node)
          if (whole) setActivatorNodeRef(node)
        }}
        {...(whole && { ...attributes, onKeyDown: grab?.onKeyDown, onTouchStart: grab?.onTouchStart })}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && !(e.target as Element).closest(WRITING)) grab?.onPointerDown?.(e)
        }}
        data-dragging={isDragging ? "" : undefined}
        // Quieta, sin la transición de dnd-kit: anularía la que tenga lo de dentro para su color.
        style={transform ? { transform: CSS.Translate.toString(transform), transition } : undefined}
        className={cn(
          whole && "select-none",
          copied
            ? "data-dragging:opacity-40"
            : "data-dragging:relative data-dragging:z-10 data-dragging:cursor-grabbing data-dragging:bg-popover data-dragging:shadow-lg data-dragging:ring-1 data-dragging:ring-foreground/10",
        )}
      >
        {children}
      </Slot.Root>
    </ItemContext>
  )
}

/** El asa: seis puntos de los que se coge una fila. */
export function SortableHandle({ label, className, ...props }: Omit<ComponentProps<typeof Button>, "children" | "aria-label"> & { label: string }) {
  const item = useContext(ItemContext)
  if (!item) throw new Error("SortableHandle va dentro de SortableItem.")
  const { attributes, grab, setActivatorNodeRef, setHandle } = item
  useLayoutEffect(() => {
    setHandle(true)
    return () => setHandle(false)
  }, [setHandle])
  return (
    <Button
      ref={setActivatorNodeRef}
      type="button"
      variant="ghost"
      size="icon-xs"
      className={cn("cursor-grab touch-none text-muted-foreground active:cursor-grabbing", className)}
      {...attributes}
      onPointerDown={grab?.onPointerDown}
      onKeyDown={grab?.onKeyDown}
      // Se pulsa para llevarla, no para abrir su fila.
      onClick={(e) => e.stopPropagation()}
      {...props}
      aria-label={label}
    >
      <DotsSixVerticalIcon weight="bold" />
    </Button>
  )
}

export interface SortableListProps<T extends Id> {
  ids: T[]
  onReorder: (ids: T[]) => void
  labels?: Partial<SortableLabels>
  className?: string
  /** Un `SortableRow` por cada una, en el orden de `ids`. */
  children: ReactNode
}

/** Una lista que se ordena arrastrando o con el teclado: las columnas de una tabla, las etapas de un embudo. */
export function SortableList<T extends Id>({ ids, onReorder, labels, className, children }: SortableListProps<T>) {
  return (
    <SortableGroups
      groups={{ list: ids }}
      onMove={(id, _, before) => {
        const rest = ids.filter((other) => other !== id)
        rest.splice(before === null ? rest.length : rest.indexOf(before), 0, id)
        onReorder(rest)
      }}
      labels={labels}
    >
      {() => (
        <SortableGroup id="list">
          <div role="list" className={cn("flex flex-col", className)}>
            {children}
          </div>
        </SortableGroup>
      )}
    </SortableGroups>
  )
}

/** Una fila de la lista: un `Item` con su asa. Dentro, lo de cualquier `Item`: `ItemContent` e `ItemActions`. */
export function SortableRow({
  id,
  handleLabel,
  disabled,
  children,
  ...props
}: Omit<ComponentProps<typeof Item>, "id"> & { id: Id; handleLabel: string; disabled?: boolean }) {
  return (
    <SortableItem id={id} disabled={disabled}>
      <Item role="listitem" size="xs" {...props}>
        <ItemMedia className="group-has-data-[slot=item-description]/item:translate-y-0 group-has-data-[slot=item-description]/item:self-center">
          <SortableHandle label={handleLabel} />
        </ItemMedia>
        {children}
      </Item>
    </SortableItem>
  )
}
