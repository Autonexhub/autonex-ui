import { CHANNELS, type ChannelType } from "../../lib/channels"
import { ChartEmpty } from "./chart-empty"
import { AreaChart } from "./series-chart"

/** Lo que ha entrado en una hora por cada canal. */
export type HourlyActivity = { hour: number } & Partial<Record<ChannelType, number>>

export interface HourlyChartLabels extends Partial<Record<ChannelType, string>> {
  /** Qué enseña, para el lector de pantalla. */
  chart: string
  noData: string
  hour: (hour: number) => string
}

export const DEFAULT_HOURLY_CHART_LABELS: HourlyChartLabels = {
  chart: "Conversaciones por hora",
  noData: "Sin actividad",
  hour: (hour) => `${hour} h`,
}

export interface HourlyChartProps {
  data: HourlyActivity[]
  labels?: Partial<HourlyChartLabels>
}

/** A qué horas llaman o escriben: una línea por canal, con su color y su cifra real, solo de los que tienen actividad. */
export function HourlyChart({ data, labels: labelsProp }: HourlyChartProps) {
  const labels = { ...DEFAULT_HOURLY_CHART_LABELS, ...labelsProp }
  // Hay organizaciones a las que la API no les manda este dato.
  const rows = data ?? []
  const active = (Object.keys(CHANNELS) as ChannelType[]).filter((channel) => rows.some((row) => row[channel]))
  if (!active.length) return <ChartEmpty title={labels.noData} />
  return (
    <AreaChart
      label={labels.chart}
      data={rows}
      index="hour"
      formatIndex={(hour) => labels.hour(Number(hour))}
      series={active.map((channel) => ({ key: channel, label: labels[channel] ?? CHANNELS[channel].label, color: CHANNELS[channel].color }))}
    />
  )
}
