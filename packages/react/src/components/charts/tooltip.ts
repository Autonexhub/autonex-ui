import { dashes } from "./theme"

export interface ChartTooltipRow {
  label: string
  /** La cifra, ya escrita con su unidad. */
  value: string
  /** Color de su serie. Sin él, la fila es un desglose o un total. */
  color?: string
  /** Previsión: la muestra sale discontinua, como su línea. */
  dashed?: boolean
  /** Total: el nombre también en tinta. */
  strong?: boolean
}

export interface ChartTooltip {
  title?: string
  rows: ChartTooltipRow[]
  /** Una frase debajo. */
  note?: string
}

const add = (parent: HTMLElement, className: string, text = ""): HTMLElement => {
  const el = document.createElement("div")
  el.className = className
  el.textContent = text
  parent.append(el)
  return el
}

/** El globo de shadcn/ui (`ChartTooltipContent`), que ECharts pide como elemento. Todo entra como texto, nunca como HTML. */
export function tooltipContent({ title, rows, note }: ChartTooltip): HTMLElement {
  const box = document.createElement("div")
  box.className = "grid min-w-32 gap-1.5"
  if (title) add(box, "font-medium", title)
  for (const { label, value, color, dashed, strong } of rows) {
    const row = add(box, "flex items-center gap-2 leading-none")
    row.dataset.row = ""
    if (color) {
      const mark = add(row, dashed ? "h-0.5 w-2.5 shrink-0" : "size-2.5 shrink-0 rounded-[2px]")
      mark.style.background = dashed ? dashes(color) : color
    } else if (!strong && rows.length > 1) add(row, "w-2.5 shrink-0")
    add(row, strong ? "font-medium" : "text-muted-foreground", label)
    add(row, "ml-auto pl-4 font-medium tabular-nums", value)
  }
  if (note) add(box, "max-w-56 text-muted-foreground whitespace-normal", note)
  return box
}
