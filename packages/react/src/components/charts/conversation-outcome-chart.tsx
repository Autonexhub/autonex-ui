import { formatNumber, formatPercent } from "../../lib/format"
import { Skeleton } from "../ui/skeleton"
import { ChartEmpty } from "./chart-empty"
import { BarChart } from "./series-chart"

export interface ConversationOutcome {
  label: string
  count: number
}

export interface ConversationOutcomeChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string
  conversations: string
  noData: string
}

export const DEFAULT_CONVERSATION_OUTCOME_CHART_LABELS: ConversationOutcomeChartLabels = {
  chart: "Resultado de las conversaciones",
  conversations: "Conversaciones",
  noData: "Sin datos",
}

export interface ConversationOutcomeChartProps {
  data: ConversationOutcome[]
  /** Todas las conversaciones: con él se calcula qué parte es cada resultado. */
  total: number
  loading?: boolean
  /** Qué quiere decir un resultado; sale en el globo. */
  getDescription?: (label: string) => string | undefined
  labels?: Partial<ConversationOutcomeChartLabels>
}

/** Cómo acaban las conversaciones, de lo que más pasa a lo que menos. */
export function ConversationOutcomeChart({ data, total, loading, getDescription, labels: labelsProp }: ConversationOutcomeChartProps) {
  const labels = { ...DEFAULT_CONVERSATION_OUTCOME_CHART_LABELS, ...labelsProp }
  const height = Math.max(288, data.length * 36)
  if (loading) return <Skeleton className="w-full" style={{ height }} />
  if (!data.length) return <ChartEmpty title={labels.noData} />
  return (
    <BarChart
      label={labels.chart}
      data={[...data].sort((a, b) => b.count - a.count)}
      index="label"
      series={[{ key: "count", label: labels.conversations, color: "var(--chart-2)" }]}
      height={height}
      tooltip={({ label, count }) => ({
        title: label,
        rows: [{ label: labels.conversations, value: `${formatNumber(count)} (${formatPercent(count, total)})`, color: "var(--chart-2)" }],
        note: getDescription?.(label),
      })}
    />
  )
}
