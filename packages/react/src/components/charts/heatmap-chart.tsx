import { formatNumber } from "../../lib/format"
import { DataTable } from "./data-table"
import { ChartBox } from "./echart"
import { tooltipContent } from "./tooltip"

export interface HeatmapChartLabels {
  less: string
  more: string
}

export const DEFAULT_HEATMAP_CHART_LABELS: HeatmapChartLabels = { less: "Menos", more: "Más" }

export interface HeatmapChartProps {
  /** Qué enseña la gráfica, en una frase. Lo dice el lector de pantalla. */
  label: string
  /** Las horas, por ejemplo. */
  columns: string[]
  /** Los días, por ejemplo. */
  rows: string[]
  /** Una lista por fila, con una cifra por columna. */
  values: number[][]
  formatValue?: (value: number) => string
  /** Alto en píxeles, sin la escala. */
  height?: number
  className?: string
  labels?: Partial<HeatmapChartLabels>
}

/** Cuándo pasa algo: cuanto más oscura la casilla (más clara, en el tema oscuro), más hay. */
export function HeatmapChart({ label, columns, rows, values, formatValue = formatNumber, height = 288, className, labels: labelsProp }: HeatmapChartProps) {
  const labels = { ...DEFAULT_HEATMAP_CHART_LABELS, ...labelsProp }
  const cells = values.flatMap((row, y) => row.map((value, x) => [x, y, value]))
  return (
    <div className={className ?? "relative w-full"}>
      <ChartBox
        label={label}
        height={height}
        count={cells.length}
        stride={columns.length}
        option={{
          xAxis: { type: "category", data: columns, axisLabel: { hideOverlap: true } },
          yAxis: { type: "category", data: rows, inverse: true },
          visualMap: { type: "continuous", show: false, min: 0, max: Math.max(1, ...values.flat()) },
          tooltip: {
            trigger: "item",
            formatter: (params) => {
              const [x, y, value] = cells[[params].flat()[0].dataIndex]
              return tooltipContent({ rows: [{ label: `${rows[y]}, ${columns[x]}`, value: formatValue(value) }] })
            },
          },
          series: { type: "heatmap", data: cells },
        }}
      >
        <DataTable label={label} columns={columns} rows={rows.map((name, y) => ({ name, cells: values[y].map(formatValue) }))} />
      </ChartBox>
      <div className="flex items-center justify-center gap-2 pt-3 text-xs text-muted-foreground">
        {labels.less}
        <span className="h-2 w-24 rounded-full bg-[linear-gradient(90deg,var(--chart-heat-1),var(--chart-heat-2),var(--chart-heat-3))]" aria-hidden />
        {labels.more}
      </div>
    </div>
  )
}
