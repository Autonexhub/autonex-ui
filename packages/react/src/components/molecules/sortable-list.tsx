import type { ReactNode } from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type UniqueIdentifier,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import { DotsSixVerticalIcon } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"

/** Lista que se ordena arrastrando o con el teclado: la de Columnas y la de Marcadores. */
export function SortableList({
  ids,
  onReorder,
  children,
}: {
  ids: string[]
  onReorder: (ids: string[]) => void
  children: ReactNode
}) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const place = (id: UniqueIdentifier) => `en el puesto ${ids.indexOf(String(id)) + 1} de ${ids.length}`

  function onDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      onReorder(arrayMove(ids, ids.indexOf(String(active.id)), ids.indexOf(String(over.id))))
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: {
          draggable: "Pulsa espacio para cogerlo, muévelo con las flechas y vuelve a pulsar espacio para soltarlo. Escape lo deja donde estaba.",
        },
        announcements: {
          onDragStart: ({ active }) => `Cogido, ${place(active.id)}.`,
          onDragOver: ({ over }) => (over ? `Ahora ${place(over.id)}.` : undefined),
          onDragEnd: ({ over }) => (over ? `Soltado ${place(over.id)}.` : undefined),
          onDragCancel: () => "Se queda donde estaba.",
        },
      }}
    >
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul className="flex flex-col">{children}</ul>
      </SortableContext>
    </DndContext>
  )
}

/** Una fila de la lista: el asa para moverla y lo que lleve dentro. */
export function SortableRow({ id, handleLabel, children }: { id: string; handleLabel: string; children: ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
    attributes: { roleDescription: "ordenable" },
  })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("flex items-center gap-2 rounded-2xl p-1 text-sm hover:bg-muted", isDragging && "opacity-50")}
    >
      <Button
        variant="ghost"
        size="icon-xs"
        className="cursor-grab touch-none text-muted-foreground active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label={handleLabel}
      >
        <DotsSixVerticalIcon />
      </Button>
      {children}
    </li>
  )
}
