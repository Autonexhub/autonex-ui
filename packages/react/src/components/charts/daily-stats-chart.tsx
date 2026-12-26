import { formatDay, formatDuration, formatMoney, formatNumber } from "../../lib/format"
import { StatCard, StatCardGrid } from "../molecules/stat-card"
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card"
import { ChartEmpty } from "./chart-empty"
import { BarChart } from "./series-chart"

export interface DailyStatEntry {
  /** «2026-09-01». */
  date: string
  calls: number
  cost: number
  bookings: number
}

export interface DailyStatsTotals {
  total_cost: number
  cost_per_conversation: number
  cost_per_booking: number | null
  avg_calls_per_day: number
  avg_duration_seconds: number
  cost_per_minute: number
  total_bookings: number
  avg_bookings_per_day: number
}

export interface DailyStatsData {
  daily: DailyStatEntry[]
  totals: DailyStatsTotals
}

export interface DailyStatsChartLabels {
  calls: string
  bookings: string
  cost: string
  callsTitle: string
  callsAndBookingsTitle: string
  costTitle: string
  totalCost: string
  costPerConversation: string
  callsPerDay: string
  bookingsPerDay: string
  duration: string
  costPerMinute: string
  costPerBooking: string
  noData: string
}

export const DEFAULT_DAILY_STATS_CHART_LABELS: DailyStatsChartLabels = {
  calls: "Llamadas",
  bookings: "Reservas",
  cost: "Coste",
  callsTitle: "Llamadas al día",
  callsAndBookingsTitle: "Llamadas y reservas al día",
  costTitle: "Coste al día",
  totalCost: "Coste total",
  costPerConversation: "Coste por conversación",
  callsPerDay: "Media de llamadas al día",
  bookingsPerDay: "Media de reservas al día",
  duration: "Duración media",
  costPerMinute: "Coste por minuto",
  costPerBooking: "Coste por reserva",
  noData: "Sin datos",
}

export interface DailyStatsChartProps {
  data: DailyStatsData
  labels?: Partial<DailyStatsChartLabels>
}

/** El día a día de un módulo: las cifras del periodo y dos gráficas, porque llamadas y euros no comparten escala. */
export function DailyStatsChart({ data, labels: labelsProp }: DailyStatsChartProps) {
  const labels = { ...DEFAULT_DAILY_STATS_CHART_LABELS, ...labelsProp }
  if (!data?.daily || !data.totals) return null
  const { daily, totals } = data
  const books = totals.total_bookings > 0
  const activity = books ? labels.callsAndBookingsTitle : labels.callsTitle
  return (
    <div className="flex flex-col gap-4">
      <StatCardGrid>
        <StatCard label={labels.totalCost} value={formatMoney(totals.total_cost)} />
        <StatCard label={labels.costPerConversation} value={formatMoney(totals.cost_per_conversation)} />
        {books && totals.cost_per_booking !== null && <StatCard label={labels.costPerBooking} value={formatMoney(totals.cost_per_booking)} />}
        <StatCard label={labels.costPerMinute} value={formatMoney(totals.cost_per_minute)} />
        <StatCard label={labels.callsPerDay} value={formatNumber(totals.avg_calls_per_day)} />
        {books && <StatCard label={labels.bookingsPerDay} value={formatNumber(totals.avg_bookings_per_day)} />}
        <StatCard label={labels.duration} value={formatDuration(totals.avg_duration_seconds)} />
      </StatCardGrid>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{activity}</CardTitle>
          </CardHeader>
          <CardContent>
            {daily.length ? (
              <BarChart
                label={activity}
                data={daily}
                index="date"
                formatIndex={formatDay}
                series={[{ key: "calls", label: labels.calls }, ...(books ? [{ key: "bookings" as const, label: labels.bookings }] : [])]}
              />
            ) : (
              <ChartEmpty title={labels.noData} />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>{labels.costTitle}</CardTitle>
          </CardHeader>
          <CardContent>
            {daily.length ? (
              <BarChart
                label={labels.costTitle}
                data={daily}
                index="date"
                formatIndex={formatDay}
                formatValue={formatMoney}
                formatAxis={(value) => formatMoney(value, "EUR", { minimumFractionDigits: 0 })}
                series={[{ key: "cost", label: labels.cost, color: "var(--chart-4)" }]}
              />
            ) : (
              <ChartEmpty title={labels.noData} />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
