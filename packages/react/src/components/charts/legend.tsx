import { cn } from "../../lib/utils"
import { dashes } from "./theme"

export interface LegendItem {
  key: string
  label: string
  color: string
  dashed?: boolean
}

interface SeriesLegendProps {
  items: LegendItem[]
  hidden: string[]
  onHiddenChange: (hidden: string[]) => void
  /** Nombre del objetivo, para cuando la gráfica es tan estrecha que no cabe junto a su línea. */
  target?: string
}

const Swatch = ({ color, dashed }: Pick<LegendItem, "color" | "dashed">) => (
  <span className={cn("shrink-0 group-aria-[pressed=false]/serie:opacity-40", dashed ? "h-0.5 w-2.5" : "size-2 rounded-full")} style={{ background: dashed ? dashes(color) : color }} aria-hidden />
)

/**
 * Bajo la gráfica, como la de shadcn/ui. Cada nombre enciende o apaga su serie, y la apagada sale tachada; la última
 * encendida no se puede apagar.
 */
export function SeriesLegend({ items, hidden, onHiddenChange, target }: SeriesLegendProps) {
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
          aria-disabled={(visible.length === 1 && visible[0]!.key === key) || undefined}
          onClick={() => toggle(key)}
          className="group/serie -mx-1.5 flex items-center gap-1.5 rounded-full px-1.5 text-muted-foreground outline-none not-aria-disabled:hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 aria-disabled:cursor-not-allowed aria-[pressed=false]:line-through"
        >
          <Swatch color={color} dashed={dashed} />
          {label}
        </button>
      ))}
      {target && (
        <span className="flex items-center gap-1.5 text-muted-foreground @[480px]:hidden">
          <Swatch color="var(--muted-foreground)" dashed />
          {target}
        </span>
      )}
    </div>
  )
}
