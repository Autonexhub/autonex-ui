import { useEffect, useRef, type ReactNode } from "react"
import { ArrowDownIcon, ArrowUpIcon } from "@phosphor-icons/react"
import { formatNumber } from "../../lib/format"
import { cn } from "../../lib/utils"
import { Button } from "../ui/button"
import { Kbd } from "../ui/kbd"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"

export interface RowNavLabels {
  previous: string
  next: string
  /** Con las cifras ya escritas en el idioma de la app. */
  position: (at: { index: string; total: string }) => string
}

export const DEFAULT_ROW_NAV_LABELS: RowNavLabels = {
  previous: "Anterior",
  next: "Siguiente",
  position: ({ index, total }) => `${index} de ${total}`,
}

export interface RowNavProps {
  /** Por cuál va; la primera es la 1. */
  index: number
  total: number
  /** Sin ella no hay a dónde ir y la flecha se apaga. */
  onPrevious?: () => void
  onNext?: () => void
  /** Lo que se lee, si «3 de 13» se queda corto: «3 de 13 en Cribado». */
  children?: ReactNode
  labels?: Partial<RowNavLabels>
  /** Solo para colocarlo. */
  className?: string
}

/** Se está escribiendo o eligiendo en un menú, o hay una ventana por encima de las flechas. */
const busy = (target: EventTarget | null, nav: Element) =>
  (target instanceof HTMLElement &&
    (target.isContentEditable || target.closest("input, textarea, select, [role=menu], [role=listbox], [role=combobox]") !== null)) ||
  [...document.querySelectorAll("[role=dialog][data-state=open], [role=alertdialog][data-state=open]")].some((el) => !el.contains(nav))

/** De una fila a la de al lado sin volver a la lista, con las flechas o con J y K. En el móvil, solo las flechas. */
export function RowNav({ index, total, onPrevious, onNext, children, labels, className }: RowNavProps) {
  const l = { ...DEFAULT_ROW_NAV_LABELS, ...labels }
  const nav = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || busy(event.target, nav.current!)) return
      const key = event.key.toLowerCase()
      if (key === "k") onPrevious?.()
      if (key === "j") onNext?.()
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onPrevious, onNext])

  return (
    <div ref={nav} className={cn("flex items-center gap-1", className)}>
      <Arrow label={l.previous} shortcut="K" onClick={onPrevious}>
        <ArrowUpIcon />
      </Arrow>
      <Arrow label={l.next} shortcut="J" onClick={onNext}>
        <ArrowDownIcon />
      </Arrow>
      <span aria-live="polite" className="hidden text-sm whitespace-nowrap text-muted-foreground tabular-nums sm:inline">
        {children ?? l.position({ index: formatNumber(index), total: formatNumber(total) })}
      </span>
    </div>
  )
}

function Arrow({ label, shortcut, onClick, children }: { label: string; shortcut: string; onClick?: () => void; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} aria-keyshortcuts={shortcut} disabled={!onClick} onClick={onClick}>
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {label} <Kbd>{shortcut}</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}
