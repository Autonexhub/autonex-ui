import { useState, type KeyboardEvent, type ReactNode } from "react"
import { dateLong, toDateKey } from "../../lib/booking-time"
import { formatMonth, weekdayNames } from "../../lib/format"
import { cn } from "../../lib/utils"
import { Card } from "../ui/card"
import { Skeleton } from "../ui/skeleton"

export interface MonthGridProps {
  /** Cualquier día del mes que se ve. */
  month: Date
  /** Lo que hay ese día («2026-12-28»), debajo de su número. No se pulsa: se pulsa el día. Donde no cabe, un punto. */
  renderDay: (day: string) => ReactNode
  onSelect: (day: string) => void
  /** El día elegido, si se queda marcado. */
  selected?: string | null
  /** Aún no se sabe qué hay cada día. */
  loading?: boolean
}

const STEPS: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }

/** Un mes entero, de lunes a domingo, junto a `TimeGrid`: qué hay cada día. Son siempre seis semanas, para que lo de debajo no se mueva al pasar de mes. */
export function MonthGrid({ month, renderDay, onSelect, selected, loading = false }: MonthGridProps) {
  const [focused, setFocused] = useState<string | null>(null)
  const [year, at] = [month.getFullYear(), month.getMonth()]
  const monday = 1 - ((new Date(year, at, 1).getDay() + 6) % 7)
  const weeks = Array.from({ length: 6 }, (_, week) =>
    Array.from({ length: 7 }, (_, i) => {
      const date = new Date(year, at, monday + week * 7 + i)
      return { date, key: toDateKey(date), outside: date.getMonth() !== at }
    }),
  )
  const days = weeks.flat().filter((day) => !day.outside)
  const today = toDateKey(new Date())
  const seen = (key?: string | null) => days.find((day) => day.key === key)?.key
  // Una sola parada del tabulador, y dentro se va con las flechas.
  const stop = seen(focused) ?? seen(selected) ?? seen(today) ?? days[0].key

  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = STEPS[e.key]
    if (!step) return
    e.preventDefault()
    const buttons = [...e.currentTarget.querySelectorAll("button")]
    buttons[buttons.indexOf(e.target as HTMLButtonElement) + step]?.focus()
  }

  return (
    <Card role="grid" aria-label={formatMonth(month)} aria-busy={loading} className="@container/month gap-0 py-0" onKeyDown={move}>
      <div role="row" className="grid grid-cols-7 border-b">
        {weekdayNames("short").map((name) => (
          <div key={name} role="columnheader" className="p-2 text-center text-xs font-medium text-muted-foreground">{name}</div>
        ))}
      </div>
      {weeks.map((week) => (
        <div key={week[0].key} role="row" className="group/week grid grid-cols-7 border-b last:border-b-0">
          {week.map(({ date, key, outside }) => {
            const content = loading ? !outside && <Skeleton className="h-5 w-14 max-w-full" /> : renderDay(key)
            return (
              <div key={key} role="gridcell" aria-selected={selected === undefined ? undefined : selected === key} className="flex min-w-0 border-l first:border-l-0 aria-selected:bg-muted">
                <button
                  type="button"
                  aria-current={key === today ? "date" : undefined}
                  tabIndex={key === stop ? 0 : -1}
                  onFocus={() => setFocused(key)}
                  onClick={() => onSelect(key)}
                  className={cn(
                    "flex min-h-14 min-w-0 flex-1 flex-col items-center gap-1 p-1 outline-none hover:bg-muted focus-visible:rounded-2xl focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset @xl/month:min-h-24 @xl/month:items-start @xl/month:gap-2 @xl/month:p-2",
                    outside && "text-muted-foreground",
                  )}
                >
                  <span className="sr-only">{dateLong(key)}</span>
                  <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-medium tabular-nums", key === today && "bg-primary text-primary-foreground")}>
                    {date.getDate()}
                  </span>
                  {content && (
                    <>
                      <span aria-hidden className="size-1.5 rounded-full bg-primary @xl/month:hidden" />
                      <span className="flex max-w-full flex-wrap items-center gap-1 text-left text-xs @max-xl/month:sr-only">{content}</span>
                    </>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      ))}
    </Card>
  )
}
