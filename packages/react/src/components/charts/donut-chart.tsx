import type { ReactNode } from "react"
import { formatNumber, formatPercent } from "../../lib/format"
import { cn } from "../../lib/utils"
import { ChartBox } from "./echart"
import { CHART_COLORS } from "./theme"
import { tooltipContent } from "./tooltip"

export interface DonutSlice {
  label: string
  value: number
  /** Color del tema. Si falta, el siguiente de la paleta. */
  color?: string
}

export interface DonutChartProps {
  /** Qué enseña la gráfica, en una frase. Lo dice el lector de pantalla. */
  label: string
  /** De dos a seis partes: con más, junta las pequeñas en «Otros». */
  data: DonutSlice[]
  formatValue?: (value: number) => string
  /** Lo que va en el hueco: el total, por ejemplo. */
  children?: ReactNode
  className?: string
}

/** Cómo se reparte un total. Al lado, cada parte con su porcentaje. */
export function DonutChart({ label, data, formatValue = formatNumber, children, className }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const slices = data.map((d, i) => ({ ...d, color: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }))
  const share = (value: number) => formatPercent(value, total, value > 0 && value / total < 0.01 ? 1 : 0)
  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-x-10 gap-y-4", className)}>
      <div className="relative size-50">
        <ChartBox
          label={label}
          height={200}
          count={slices.length}
          option={{
            tooltip: {
              trigger: "item",
              formatter: (params) => {
                const slice = slices[[params].flat()[0].dataIndex]
                return tooltipContent({ rows: [{ label: slice.label, value: formatValue(slice.value), color: slice.color }] })
              },
            },
            series: { type: "pie", radius: ["72%", "100%"], label: { show: false }, data: slices.map((s) => ({ name: s.label, value: s.value, itemStyle: { color: s.color } })) },
          }}
        />
        {children && <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">{children}</div>}
      </div>
      <ul className="flex flex-col gap-3 text-xs text-muted-foreground">
        {slices.map((s) => (
          <li key={s.label} className="flex items-center gap-1.5">
            <span className="size-2 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}, {share(s.value)}
          </li>
        ))}
      </ul>
    </div>
  )
}
