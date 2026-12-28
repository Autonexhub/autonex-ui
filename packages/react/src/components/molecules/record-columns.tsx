import { useEffect, useRef, useState, type ReactNode } from "react"
import { useDefaultLayout } from "react-resizable-panels"
import { cn } from "../../lib/utils"
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "../ui/resizable"

export interface RecordColumnsLabels {
  /** El nombre de la línea que separa dos columnas. */
  resize: string
}

export const DEFAULT_RECORD_COLUMNS_LABELS: RecordColumnsLabels = {
  resize: "Cambiar el ancho de las columnas",
}

export interface RecordColumnsProps {
  /** Quién es y sus datos. */
  left: ReactNode
  /** Lo que ha pasado y lo que toca hacer. */
  center: ReactNode
  /** Lo que cuelga de ella: sus negocios, sus tareas. */
  right: ReactNode
  /** Con qué nombre recuerda el navegador el ancho que se les da. Cada tipo de ficha, el suyo. */
  storageKey?: string
  /** En una sola columna, lo del centro va primero: para decidir sin bajar por toda la ficha. */
  centerFirst?: boolean
  labels?: Partial<RecordColumnsLabels>
}

/** Hay navegadores que no dejan guardar nada: las columnas salen como al principio. */
const BROWSER = {
  getItem: (key: string) => {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  setItem: (key: string, layout: string) => {
    try {
      localStorage.setItem(key, layout)
    } catch {
      // Sin sitio donde guardarlo.
    }
  },
}
const NOWHERE = { getItem: () => null, setItem: () => {} }

// El margen de arriba y el de abajo van dentro de lo que se desplaza: así el contenido llega hasta la línea de la cabecera.
// El de 1 px a los lados deja sitio al borde de las tarjetas, que se dibuja por fuera. El hueco de la barra está siempre
// guardado: nada se mueve cuando sale.
const COLUMN =
  "flex flex-col gap-6 *:shrink-0 @max-5xl/record:overflow-visible! @5xl/record:scrollbar-gutter-stable @5xl/record:px-px @5xl/record:py-6"

/**
 * Las tres columnas de una ficha, con los márgenes de la página. Con sitio, cada una se desplaza por su lado y se les cambia
 * el ancho arrastrando la línea que las separa (doble clic, como al principio). Si Rambo o el menú se lo quitan, la tercera
 * baja debajo de la primera; en el móvil, una debajo de otra. Es solo CSS: lo que se esté escribiendo dentro no se pierde.
 */
export function RecordColumns({ left, center, right, storageKey, centerFirst = false, labels }: RecordColumnsProps) {
  const t = { ...DEFAULT_RECORD_COLUMNS_LABELS, ...labels }
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: storageKey ?? "",
    storage: storageKey ? BROWSER : NOWHERE,
    onlySaveAfterUserInteractions: true,
  })
  // Donde no caben las tres, la línea no se ve y tampoco se arrastra.
  const line = useRef<HTMLDivElement>(null)
  const [stacked, setStacked] = useState(false)
  useEffect(() => {
    const group = line.current?.parentElement
    if (!group) return
    const observer = new ResizeObserver(() => setStacked(line.current?.getClientRects().length === 0))
    observer.observe(group)
    return () => observer.disconnect()
  }, [])

  const handle = { withHandle: true, "aria-label": t.resize, className: "mr-4 ml-1.5 @max-5xl/record:hidden" }
  return (
    <div data-slot="record-columns" className="@container/record h-full">
      <div className="px-4 py-6 md:px-10 @5xl/record:h-full @5xl/record:min-h-96 @5xl/record:py-0 @5xl/record:pr-7.5">
        <ResizablePanelGroup
          orientation="horizontal"
          disabled={stacked}
          defaultLayout={defaultLayout}
          onLayoutChanged={onLayoutChanged}
          className={cn(
            // `!`: el original lleva su alto y su `flex` escritos en el propio elemento.
            "@max-5xl/record:grid! @max-5xl/record:h-auto! @max-5xl/record:grid-cols-1 @max-5xl/record:gap-6 @max-5xl/record:overflow-visible!",
            "@3xl/record:@max-5xl/record:grid-cols-[18.75rem_minmax(0,1fr)] @3xl/record:grid-rows-[auto_1fr] @3xl/record:*:data-[column=center]:row-span-2",
            centerFirst && "@max-3xl/record:*:data-[column=center]:order-first",
          )}
        >
          <ResizablePanel id="record-left" defaultSize="29%" minSize="18%" maxSize="45%" className={COLUMN}>
            {left}
          </ResizablePanel>
          <ResizableHandle elementRef={line} {...handle} />
          {/* Sin `defaultSize`, el doble clic en la segunda línea devuelve su ancho a la derecha y no al centro. */}
          <ResizablePanel id="record-center" data-column="center" minSize="30%" className={COLUMN}>
            {center}
          </ResizablePanel>
          <ResizableHandle {...handle} />
          <ResizablePanel id="record-right" defaultSize="29%" minSize="18%" maxSize="45%" className={COLUMN}>
            {right}
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  )
}
