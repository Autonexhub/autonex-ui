import { CaretDown } from "@phosphor-icons/react"
import { formatNumber, formatPercent } from "../../lib/format"
import { Button } from "../ui/button"
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from "../ui/popover"
import { ChartEmpty } from "./chart-empty"
import { DataTable } from "./data-table"
import { ChartBox } from "./echart"
import { tooltipContent } from "./tooltip"

export interface FunnelStep {
  step: string
  count: number
}

/** Por qué se quedan entre un paso y el siguiente: motivo y cuántos. */
export interface FunnelDropoffs {
  [stepKey: string]: Record<string, number>
}

export interface ConversionFunnelChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string
  noData: string
  count: string
  share: string
  dropoff: (count: string, share: string) => string
  reasons: string
  total: (first: string, last: string, share: string) => string
}

export const DEFAULT_CONVERSION_FUNNEL_CHART_LABELS: ConversionFunnelChartLabels = {
  chart: "Embudo de conversión",
  noData: "Sin datos",
  count: "Cantidad",
  share: "Del total",
  dropoff: (count, share) => `${count} se quedan aquí (${share})`,
  reasons: "Por qué se quedan aquí",
  total: (first, last, share) => `De ${first} llegan al final ${last} (${share})`,
}

export interface ConversionFunnelChartProps {
  /** Los pasos, del primero al último. */
  data: FunnelStep[]
  dropoffs?: FunnelDropoffs
  labels?: Partial<ConversionFunnelChartLabels>
}

const DROPOFF_KEYS = ["total_to_interaction", "interaction_to_tools", "tools_to_booking"]
const STEP = 56
const GAP = 32

/** Cuántos pasan de un paso al siguiente y cuántos se quedan por el camino. */
export function ConversionFunnelChart({ data, dropoffs, labels: labelsProp }: ConversionFunnelChartProps) {
  const labels = { ...DEFAULT_CONVERSION_FUNNEL_CHART_LABELS, ...labelsProp }
  if (!data.length) return <ChartEmpty title={labels.noData} />
  const [first, last] = [data[0], data[data.length - 1]]
  const shareOf = (count: number) => formatPercent(count, first.count)
  const colorOf = (i: number) => `var(--chart-funnel-${Math.min(i, 3) + 1})`
  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <ChartBox
          label={labels.chart}
          height={data.length * STEP + (data.length - 1) * GAP}
          count={data.length}
          option={(width) => ({
            tooltip: {
              trigger: "item",
              formatter: (params) => {
                const { step, count } = data[[params].flat()[0].dataIndex]
                return tooltipContent({ title: step, rows: [{ label: labels.share, value: shareOf(count) }] })
              },
            },
            series: {
              type: "funnel",
              sort: "none",
              gap: GAP,
              top: 0,
              bottom: 0,
              left: 0,
              width: "100%",
              min: 0,
              max: Math.max(1, first.count),
              minSize: width < 480 ? "45%" : "28%",
              label: { position: "inside", formatter: ({ name, value }) => `${name}${width < 480 ? "\n" : "  "}${formatNumber(Number(value))}`, lineHeight: 16 },
              // Los dos últimos pasos son claros y llevan la letra oscura, también en el tema oscuro.
              data: data.map(({ step, count }, i) => ({ name: step, value: count, itemStyle: { color: colorOf(i) }, label: { color: i < 2 ? "#ffffff" : "#161617" } })),
            },
          })}
        >
          <DataTable label={labels.chart} columns={[labels.count, labels.share]} rows={data.map(({ step, count }) => ({ name: step, cells: [formatNumber(count), shareOf(count)] }))} />
        </ChartBox>
        {data.slice(1).map(({ step, count }, i) => {
          const lost = data[i].count - count
          if (lost <= 0) return null
          const text = labels.dropoff(formatNumber(lost), formatPercent(lost, data[i].count))
          const reasons = Object.entries(dropoffs?.[DROPOFF_KEYS[i]] ?? {}).sort(([, a], [, b]) => b - a)
          return (
            <div key={step} className="absolute inset-x-0 flex items-center justify-center text-xs text-muted-foreground" style={{ top: (i + 1) * STEP + i * GAP, height: GAP }}>
              {reasons.length ? (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="xs">
                      {text}
                      <CaretDown data-icon="inline-end" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent>
                    <PopoverHeader>
                      <PopoverTitle>{labels.reasons}</PopoverTitle>
                    </PopoverHeader>
                    <ul className="flex flex-col gap-2 text-sm">
                      {reasons.map(([reason, n]) => (
                        <li key={reason} className="flex justify-between gap-4">
                          {reason}
                          <span className="text-muted-foreground tabular-nums">
                            {formatNumber(n)} ({formatPercent(n, lost)})
                          </span>
                        </li>
                      ))}
                    </ul>
                  </PopoverContent>
                </Popover>
              ) : (
                text
              )}
            </div>
          )
        })}
      </div>
      {data.length > 1 && first.count > 0 && (
        <p className="text-center text-sm text-muted-foreground">{labels.total(formatNumber(first.count), formatNumber(last.count), shareOf(last.count))}</p>
      )}
    </div>
  )
}
