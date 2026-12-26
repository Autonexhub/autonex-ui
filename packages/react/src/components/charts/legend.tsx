import { cn } from "../../lib/utils"
import { dashes } from "./theme"

export interface LegendItem {
  key: string
  label: string
  color: string
  dashed?: boolean
}

/** Bajo la gráfica, como la de shadcn/ui. Cada nombre enciende o apaga su serie; la última encendida no se puede apagar. */
export function SeriesLegend({ items, hidden, onHiddenChange }: { items: LegendItem[]; hidden: string[]; onHiddenChange: (hidden: string[]) => void }) {
  const visible = items.filter((i) => !hidden.includes(i.key))
  const toggle = (key: string) => {
    if (hidden.includes(key)) onHiddenChange(hidden.filter((k) => k !== key))
    else if (visible.length > 1) onHiddenChange([...hidden, key])
  }
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 pt-3 text-xs">
      {items.map(({ key, label, color, dashed }) => (
        <button
          key={key}
          type="button"
          aria-pressed={!hidden.includes(key)}
          onClick={() => toggle(key)}
          className="flex items-center gap-1.5 rounded-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 aria-[pressed=false]:opacity-50"
        >
          <span className={cn("shrink-0", dashed ? "h-0.5 w-2.5" : "size-2 rounded-full")} style={{ background: dashed ? dashes(color) : color }} aria-hidden />
          {label}
        </button>
      ))}
    </div>
  )
}
