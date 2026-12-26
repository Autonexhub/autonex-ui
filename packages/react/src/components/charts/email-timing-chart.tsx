import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Skeleton } from "../ui/skeleton"
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs"
import { ChartEmpty } from "./chart-empty"
import { AreaChart } from "./series-chart"

export interface EmailTimelinePoint {
  /** Ya escrito: «09:00» o «3 nov». */
  time: string
  sent: number
  failed: number
}

export type EmailTimingPeriod = "24h" | "30d"

export interface EmailTimingChartLabels {
  title: string
  /** Los botones del periodo. */
  hours: string
  days: string
  last24h: string
  last30d: string
  sent: string
  failed: string
  noData: string
  sentCount: (count: number) => string
  failedCount: (count: number) => string
}

export const DEFAULT_EMAIL_TIMING_CHART_LABELS: EmailTimingChartLabels = {
  title: "Actividad de correos",
  hours: "24 horas",
  days: "30 días",
  last24h: "Últimas 24 horas",
  last30d: "Últimos 30 días",
  sent: "Enviados",
  failed: "Fallidos",
  noData: "Sin correos",
  sentCount: (count) => `${count} enviados`,
  failedCount: (count) => `${count} fallidos`,
}

export interface EmailTimingChartProps {
  /** Los puntos del periodo elegido: los carga la página. */
  data: EmailTimelinePoint[]
  loading?: boolean
  period: EmailTimingPeriod
  onPeriodChange: (period: EmailTimingPeriod) => void
  className?: string
  labels?: Partial<EmailTimingChartLabels>
}

const HEIGHT = 200

/** Los correos que han salido y los que han fallado, en las últimas horas o días. */
export function EmailTimingChart({ data, loading, period, onPeriodChange, className, labels: labelsProp }: EmailTimingChartProps) {
  const labels = { ...DEFAULT_EMAIL_TIMING_CHART_LABELS, ...labelsProp }
  const sum = (key: "sent" | "failed") => data.reduce((total, d) => total + d[key], 0)
  const failed = sum("failed")
  const summary = [period === "24h" ? labels.last24h : labels.last30d, ...(loading ? [] : [labels.sentCount(sum("sent"))]), ...(failed > 0 ? [labels.failedCount(failed)] : [])]
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{labels.title}</CardTitle>
        <CardDescription>{summary.join(", ")}</CardDescription>
        <CardAction>
          <Tabs value={period} onValueChange={(value) => onPeriodChange(value as EmailTimingPeriod)}>
            <TabsList>
              <TabsTrigger value="24h">{labels.hours}</TabsTrigger>
              <TabsTrigger value="30d">{labels.days}</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardAction>
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="w-full" style={{ height: HEIGHT }} />
        ) : !data.length ? (
          <ChartEmpty title={labels.noData} height={HEIGHT} />
        ) : (
          <AreaChart
            label={labels.title}
            data={data}
            index="time"
            height={HEIGHT}
            endLabels={false}
            series={[
              { key: "sent", label: labels.sent, color: "var(--chart-2)" },
              // Fallar sí es malo: es de las pocas líneas que van en rojo.
              ...(failed > 0 ? [{ key: "failed" as const, label: labels.failed, color: "var(--destructive)" }] : []),
            ]}
          />
        )}
      </CardContent>
    </Card>
  )
}
