import type { ReactNode } from "react"
import { CheckCircleIcon, CircleIcon, RadioButtonIcon, XCircleIcon } from "@phosphor-icons/react"
import { Button } from "../ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip"
import { toDateKey } from "../../lib/booking-time"
import { formatShortDate } from "../../lib/format"
import { cn } from "../../lib/utils"

export interface ProcessStage {
  id: string | number
  name: string
  /** Cuándo se entró en ella. Si no se sabe, sale sin fecha. */
  date?: Date | null
}

export interface StageTrackLabels {
  /** De todas juntas, para quien no ve la pantalla. */
  stages: string
  done: string
  pending: string
}

export const DEFAULT_STAGE_TRACK_LABELS: StageTrackLabels = { stages: "Etapas", done: "hecha", pending: "pendiente" }

export interface StageTrackProps {
  stages: ProcessStage[]
  /** En cuál está. Si se cerró, desde cuál. */
  current?: ProcessStage["id"] | null
  /** Ha acabado bien: la actual también está hecha. */
  done?: boolean
  /** Se cerró antes de acabar: cómo («Descartada») y cuándo. Lo que faltaba ya no sale. */
  closed?: { name: string; date?: Date | null }
  labels?: Partial<StageTrackLabels>
  className?: string
}

type StepState = "done" | "current" | "pending" | "closed"
const ICONS: Record<StepState, ReactNode> = {
  done: <CheckCircleIcon weight="fill" className="text-success" />,
  current: <RadioButtonIcon weight="fill" className="text-brand" />,
  pending: <CircleIcon className="text-muted-foreground" />,
  closed: <XCircleIcon weight="fill" className="text-muted-foreground" />,
}

/** Con menos ancho que esto, el nombre no cabe en la fila y sube encima. Depende de cuántas etapas haya. */
const FITS = [
  { upTo: 5, beside: "hidden @min-[20rem]:inline", above: "@min-[20rem]:hidden", grow: "@min-[20rem]:basis-auto" },
  { upTo: 7, beside: "hidden @min-[26rem]:inline", above: "@min-[26rem]:hidden", grow: "@min-[26rem]:basis-auto" },
  { upTo: Infinity, beside: "hidden @min-[34rem]:inline", above: "@min-[34rem]:hidden", grow: "@min-[34rem]:basis-auto" },
]

/**
 * Por qué etapa va un proceso: las hechas, la actual con su nombre y las que faltan, con el día en que se entró en cada una.
 * El nombre de las demás sale al pasar por encima o con el teclado. Necesita un `TooltipProvider` por encima.
 */
export function StageTrack({ stages, current, done = false, closed, labels, className }: StageTrackProps) {
  const l = { ...DEFAULT_STAGE_TRACK_LABELS, ...labels }
  const at = stages.findIndex((stage) => stage.id === current)
  const stateOf = (i: number): StepState => (i < at || (i === at && (done || closed)) ? "done" : i === at ? "current" : "pending")

  const steps: (ProcessStage & { state: StepState; named: boolean })[] = closed
    ? [...stages.slice(0, at + 1).map((stage) => ({ ...stage, state: "done" as const, named: false })), { id: "closed", ...closed, state: "closed", named: true }]
    : stages.map((stage, i) => ({ ...stage, state: stateOf(i), named: i === at }))
  const named = steps.find((step) => step.named)
  const fit = FITS.find((f) => steps.length <= f.upTo) ?? FITS[2]

  return (
    <div className={cn("@container flex flex-col gap-2", className)}>
      {named && <p className={cn("text-sm font-medium", fit.above)}>{named.name}</p>}
      <ol aria-label={l.stages} className="-ml-1 flex">
        {steps.map((step, i) => {
          const last = i === steps.length - 1
          return (
            <li
              key={step.id}
              data-state={step.state}
              aria-current={step.named ? "step" : undefined}
              className={cn(
                "flex flex-col gap-1",
                last ? "flex-none" : "flex-1 basis-6",
                step.named ? !last && cn("min-w-0", fit.grow) : last && "-mr-1",
              )}
            >
              <div className="flex items-center">
                {step.named ? (
                  <>
                    <span className="flex size-6 shrink-0 items-center justify-center [&_svg]:size-5">{ICONS[step.state]}</span>
                    <span title={step.name} className={cn("ml-1 min-w-0 truncate text-sm font-medium", !last && "mr-2", fit.beside)}>{step.name}</span>
                  </>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button type="button" variant="ghost" size="icon-xs" aria-label={`${step.name}, ${step.state === "done" ? l.done : l.pending}`} className="shrink-0 [&_svg]:size-5!">
                        {ICONS[step.state]}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{step.name}</TooltipContent>
                  </Tooltip>
                )}
                {!last && <span aria-hidden className="h-0.5 flex-1 bg-border" />}
              </div>
              {step.date && step.state !== "pending" && (
                <time dateTime={toDateKey(step.date)} className={cn("px-1 text-xs text-muted-foreground tabular-nums", step.named && "whitespace-nowrap")}>
                  {formatShortDate(step.date)}
                </time>
              )}
            </li>
          )
        })}
      </ol>
    </div>
  )
}
