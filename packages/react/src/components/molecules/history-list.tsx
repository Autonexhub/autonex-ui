import type { ReactNode } from "react"
import { formatDayHeading, formatTime } from "../../lib/format"
import { tzOffsetMs } from "../../lib/booking-time"
import { cn } from "../../lib/utils"
import { Item, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../ui/item"

export interface HistoryEvent {
  id: string | number
  /** Qué ha pasado: «Pasa de «Nueva» a «En curso»». */
  label: ReactNode
  /** Cuándo, en ISO. */
  at: string
  /** Quién. `null`, si se ha hecho solo; sin él, no se dice. */
  actor?: { name: string | null } | null
  icon?: ReactNode
  /** Por qué, o lo que se escribió. */
  reason?: ReactNode
}

export interface HistoryListLabels {
  empty: string
  /** «16:13, por Javier Herrera» */
  eventBy: (time: string, actor: string) => string
  /** «16:13, automático» */
  eventAuto: (time: string) => string
  /** Quien lo hizo, si no se sabe su nombre. */
  someone: string
  today: string
  yesterday: string
}

export const DEFAULT_HISTORY_LIST_LABELS: HistoryListLabels = {
  empty: "Todavía no hay cambios.",
  eventBy: (time, actor) => `${time}, por ${actor}`,
  eventAuto: (time) => `${time}, automático`,
  someone: "un usuario",
  today: "Hoy",
  yesterday: "Ayer",
}

export interface HistoryListProps {
  /** De lo más nuevo a lo más viejo. */
  events: HistoryEvent[]
  /** Solo para colocarlo. */
  className?: string
  labels?: Partial<HistoryListLabels>
}

/** El reloj de Madrid, puesto en una fecha de este ordenador para escribirla con `lib/format`. */
const inMadrid = (at: string): Date => {
  const instant = Date.parse(at)
  return new Date(Number.isNaN(instant) ? NaN : instant + tzOffsetMs(instant, "Europe/Madrid") + new Date(instant).getTimezoneOffset() * 60_000)
}

/**
 * Lo que ha ido cambiando en algo (una incidencia, una candidatura, una factura): qué, a qué hora de Madrid, quién y por qué.
 * Por días, de lo más nuevo a lo más viejo.
 */
export function HistoryList({ events, className, labels }: HistoryListProps) {
  const l = { ...DEFAULT_HISTORY_LIST_LABELS, ...labels }
  if (events.length === 0) return <p className={cn("text-sm text-muted-foreground", className)}>{l.empty}</p>

  const days = new Map<string, HistoryEvent[]>()
  for (const event of events) {
    const day = formatDayHeading(inMadrid(event.at), l)
    days.set(day, [...(days.get(day) ?? []), event])
  }
  const when = ({ at, actor }: HistoryEvent) => {
    const time = formatTime(inMadrid(at))
    if (actor === undefined) return time
    return actor ? l.eventBy(time, actor.name?.trim() || l.someone) : l.eventAuto(time)
  }

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {[...days].map(([day, changes]) => (
        <section key={day} className="flex flex-col gap-2">
          <h3 className="text-xs font-medium text-muted-foreground">{day}</h3>
          <ItemGroup aria-label={day} className="gap-0">
            {changes.map((event, i) => (
              <Item key={event.id} role="listitem" size="xs" className="relative flex-nowrap items-start p-0 pb-4 last:pb-0">
                {/* Une cada icono con el siguiente. */}
                {i < changes.length - 1 && <span aria-hidden className="absolute top-6 bottom-0.5 left-2 w-px -translate-x-1/2 bg-border" />}
                <ItemMedia variant="icon" aria-hidden className="size-4 text-muted-foreground">
                  {event.icon ?? <span className="size-1.5 rounded-full bg-current" />}
                </ItemMedia>
                <ItemContent className="min-w-0 wrap-anywhere">
                  <ItemTitle className="line-clamp-none block">{event.label}</ItemTitle>
                  <ItemDescription className="tabular-nums">
                    <time dateTime={event.at}>{when(event)}</time>
                  </ItemDescription>
                  {event.reason && <ItemDescription className="line-clamp-none whitespace-pre-line">{event.reason}</ItemDescription>}
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </section>
      ))}
    </div>
  )
}
