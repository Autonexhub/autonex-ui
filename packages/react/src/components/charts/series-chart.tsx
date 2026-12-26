import { useState } from "react"
import type { EChartsOption } from "echarts"
import { formatNumber } from "../../lib/format"
import { DataTable } from "./data-table"
import { ChartBox } from "./echart"
import { SeriesLegend } from "./legend"
import { CHART_COLORS, fade } from "./theme"
import { tooltipContent, type ChartTooltip } from "./tooltip"

export interface ChartSeries<Row> {
  /** Campo de cada fila donde está la cifra. */
  key: Extract<keyof Row, string>
  /** Nombre en la leyenda, en el globo y al final de su línea. */
  label: string
  /** Color del tema (`var(--chart-2)`). Si falta, el siguiente de la paleta. */
  color?: string
  /** Las que comparten nombre de pila van una encima de otra. */
  stack?: string
  /** Previsión: línea discontinua y sin relleno. */
  dashed?: boolean
  /** Para mezclar barras y líneas en una misma gráfica. */
  type?: "area" | "bar" | "line"
}

interface CommonProps<Row> {
  /** Qué enseña la gráfica, en una frase. Lo dice el lector de pantalla. */
  label: string
  data: Row[]
  /** Campo con el día, el mes, la hora o el nombre de cada punto. */
  index: Extract<keyof Row, string>
  series: ChartSeries<Row>[]
  /** Cifras del globo, de la tabla y de encima de las barras. */
  formatValue?: (value: number) => string
  /** Cifras del eje, si van más cortas: «18 mil €». */
  formatAxis?: (value: number) => string
  /** Cómo se escribe el índice: «2026-11-03» → «3 nov». */
  formatIndex?: (value: string) => string
  /** Otro contenido para el globo. */
  tooltip?: (row: Row) => ChartTooltip
  /** Objetivo o mínimo: línea discontinua con su nombre. */
  target?: { value: number; label: string }
  /** Raya vertical con su nombre: «Hoy». */
  marker?: { index: string; label: string }
  /** Al pulsar un punto. */
  onSelect?: (row: Row) => void
  /** Alto en píxeles, sin la leyenda. */
  height?: number
  className?: string
}

export interface AreaChartProps<Row> extends CommonProps<Row> {
  /** Nombre de cada serie al final de su línea, si hay sitio. De fábrica, con dos a cuatro series. */
  endLabels?: boolean
}

export interface BarChartProps<Row> extends CommonProps<Row> {
  /** Barras tumbadas. De fábrica, solo cuando los nombres no caben debajo. */
  horizontal?: boolean
}

/** Lo que usan las gráficas de Finanzas y no hace falta fuera. */
export interface SeriesChartProps<Row> extends CommonProps<Row> {
  type: "area" | "bar"
  endLabels?: boolean
  horizontal?: boolean
}

/** Lo que ocupa un texto a 12 px, por alto. */
const textWidth = (text: string) => text.length * 7
/** Hasta aquí se escriben todos los nombres y todas las cifras. */
const FEW = 8

const numberIn = (row: object, key: string): number | null => {
  const value = (row as Record<string, unknown>)[key]
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

export function SeriesChart<Row extends object>({
  type,
  label,
  data,
  index,
  series,
  formatValue = formatNumber,
  formatAxis = formatValue,
  formatIndex = (value) => value,
  tooltip,
  target,
  marker,
  onSelect,
  height = 288,
  endLabels = series.length > 1 && series.length <= 4,
  horizontal,
  className,
}: SeriesChartProps<Row>) {
  const [hidden, setHidden] = useState<string[]>([])
  const all = series.map((s, i) => ({ ...s, type: s.type ?? type, color: s.color ?? CHART_COLORS[i % CHART_COLORS.length] }))
  const visible = all.filter((s) => !hidden.includes(s.key))
  const bars = visible.filter((s) => s.type === "bar")
  const names = data.map((row) => formatIndex(String(row[index])))
  const few = names.length <= FEW

  /** Las barras se tumban cuando la palabra más larga no cabe debajo de la suya. */
  const lies = (width: number) =>
    type === "bar" && (horizontal ?? (few && Math.max(0, ...names.flatMap((n) => n.split(" ")).map(textWidth)) > (width - 40) / names.length - 8))

  /** El extremo redondeado es solo de la punta: en una pila, del último tramo con algo. */
  const isTip = (i: number, key: string, stack?: string) => {
    const pile = stack ? bars.filter((s) => s.stack === stack && numberIn(data[i], s.key)) : []
    return !pile.length || pile[pile.length - 1].key === key
  }

  const option = (width: number): EChartsOption => {
    const lying = lies(width)
    const written = bars.length === 1 && visible.length === 1 && (few || lying)
    // Solo las líneas que llegan al final: el nombre de una que acaba antes taparía a las demás.
    const ends = endLabels && width >= 480 ? visible.filter((s) => s.type !== "bar" && numberIn(data[data.length - 1], s.key) !== null) : []
    const category = {
      type: "category" as const,
      data: names,
      boundaryGap: bars.length > 0,
      inverse: lying,
      axisLabel: lying
        ? { interval: 0, width: width * 0.4, overflow: "truncate" as const }
        : few
          ? { interval: 0, width: (width - 40) / names.length - 8, overflow: "break" as const }
          : { hideOverlap: true },
    }
    const value = {
      type: "value" as const,
      // Llamadas, reservas: sin medias unidades en el eje.
      minInterval: visible.every((s) => data.every((row) => Number.isInteger(numberIn(row, s.key) ?? 0))) ? 1 : undefined,
      show: !(lying && written),
      axisLabel: { formatter: formatAxis },
    }
    return {
      grid: {
        top: marker ? 24 : written && !lying ? 20 : 8,
        right: ends.length ? Math.max(...ends.map((s) => textWidth(s.label))) + 12 : lying && written ? Math.max(...data.map((row) => textWidth(formatValue(numberIn(row, bars[0].key) ?? 0)))) + 8 : 8,
      },
      xAxis: lying ? value : category,
      yAxis: lying ? category : value,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: bars.length ? "shadow" : "line" },
        formatter: (params) => {
          const row = data[[params].flat()[0]?.dataIndex]
          if (!row) return ""
          return tooltipContent(
            tooltip?.(row) ?? {
              title: formatIndex(String(row[index])),
              rows: visible.flatMap((s) => {
                const v = numberIn(row, s.key)
                return v === null ? [] : [{ label: s.label, value: formatValue(v), color: s.color, dashed: s.dashed }]
              }),
            },
          )
        },
      },
      series: [
        ...visible.map((s) => ({
          id: s.key,
          name: s.label,
          color: s.color,
          ...(s.type === "bar"
            ? {
                type: "bar" as const,
                stack: s.stack,
                barGap: "10%",
                barCategoryGap: "30%",
                itemStyle: { borderColor: "var(--card)", borderWidth: s.stack ? 1 : 0 },
                label: { show: written, position: lying ? ("right" as const) : ("top" as const), backgroundColor: "var(--card)", formatter: (p: { dataIndex: number }) => formatValue(numberIn(data[p.dataIndex], s.key) ?? 0) },
                data: data.map((row, i) => ({ value: numberIn(row, s.key), itemStyle: { borderRadius: isTip(i, s.key, s.stack) ? (lying ? [0, 4, 4, 0] : [4, 4, 0, 0]) : 0 } })),
              }
            : {
                type: "line" as const,
                connectNulls: s.dashed,
                lineStyle: { type: s.dashed ? ([6, 4] as number[]) : ("solid" as const) },
                areaStyle: {
                  opacity: s.type === "area" && !s.dashed ? 1 : 0,
                  color: { type: "linear" as const, x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: fade(s.color, 0.18) }, { offset: 1, color: fade(s.color, 0) }] },
                },
                endLabel: { show: ends.includes(s), formatter: s.label, distance: 8, color: "var(--muted-foreground)" },
                labelLayout: { moveOverlap: "shiftY" as const },
                data: data.map((row) => numberIn(row, s.key)),
              }),
        })),
        // Las rayas de referencia van aparte: no se apagan con ninguna serie y el eje siempre llega a ellas.
        {
          id: "$reference",
          type: "line" as const,
          silent: true,
          symbol: "none",
          lineStyle: { width: 0 },
          emphasis: { disabled: true, lineStyle: { width: 0 } },
          data: names.map(() => target?.value ?? null),
          markLine: {
            data: [
              ...(target ? [{ [lying ? "xAxis" : "yAxis"]: target.value, label: { formatter: target.label } }] : []),
              ...(marker ? [{ xAxis: data.findIndex((row) => String(row[index]) === marker.index), lineStyle: { type: "solid" as const, width: 1, color: fade("var(--muted-foreground)", 0.5) }, label: { formatter: marker.label, position: "end" as const } }] : []),
            ],
          },
        },
      ],
    }
  }

  return (
    <div className={className ?? "relative w-full"}>
      <ChartBox label={label} option={option} height={height} count={data.length} axis={(width) => (lies(width) ? "y" : "x")} onSelect={onSelect && ((i) => onSelect(data[i]))}>
        <DataTable
          label={label}
          columns={all.map((s) => s.label)}
          rows={data.map((row, i) => ({
            name: names[i],
            cells: all.map((s) => {
              const v = numberIn(row, s.key)
              return v === null ? "—" : formatValue(v)
            }),
          }))}
        />
      </ChartBox>
      {all.length > 1 && <SeriesLegend items={all} hidden={hidden} onHiddenChange={setHidden} />}
    </div>
  )
}

/** Cómo cambia algo con el tiempo: una línea por serie, con su relleno suave. */
export const AreaChart = <Row extends object>(props: AreaChartProps<Row>) => <SeriesChart type="area" {...props} />

/** Comparar cantidades: por categoría, por día o apiladas. */
export const BarChart = <Row extends object>(props: BarChartProps<Row>) => <SeriesChart type="bar" {...props} />
