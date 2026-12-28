import { useState } from "react"
import type { EChartsOption } from "echarts"
import { formatNumber } from "../../lib/format"
import { cn } from "../../lib/utils"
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
  /** Nombre de cada serie al final de su línea, si hay sitio y no se juntan. De fábrica, con dos a cuatro series. */
  endLabels?: boolean
}

export interface BarChartProps<Row> extends CommonProps<Row> {
  /** Barras tumbadas. De fábrica, solo cuando los nombres no caben debajo. */
  horizontal?: boolean
}

export interface ChartPoint {
  index: string
  value: number
  label: string
  /** Color del punto. Si falta, tinta. */
  color?: string
  /** El nombre va debajo del punto y no encima. */
  below?: boolean
}

/** Con lo que usan las gráficas de Finanzas y no hace falta fuera. */
export interface SeriesChartProps<Row> extends CommonProps<Row> {
  type: "area" | "bar"
  endLabels?: boolean
  horizontal?: boolean
  /** Lo que se lee al final de cada línea, en vez de su nombre: «Cielo 273 mil €». */
  endText?: Partial<Record<Extract<keyof Row, string>, string>>
  /** Puntos con nombre propio: el mínimo, un hito. */
  points?: ChartPoint[]
  /** Cuánto se ven las barras de una fila, de 0 a 1. */
  barOpacity?: (row: Row) => number
  /** Series apagadas, cuando las guarda quien usa la gráfica. */
  hidden?: string[]
  onHiddenChange?: (hidden: string[]) => void
}

/** Lo que ocupa un texto a 12 px, por alto. */
const textWidth = (text: string) => text.length * 7
/** Hasta aquí se escriben todos los nombres y todas las cifras. */
const FEW = 8
/** Desde este ancho caben nombres a la derecha del dibujo. El mismo que en la leyenda. */
const WIDE = 480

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
  endText,
  points = [],
  barOpacity = () => 1,
  hidden: hiddenProp,
  onHiddenChange,
  className,
}: SeriesChartProps<Row>) {
  const [ownHidden, setOwnHidden] = useState<string[]>([])
  const hidden = hiddenProp ?? ownHidden
  const all = series.map((s, i) => ({ ...s, type: s.type ?? type, color: s.color ?? CHART_COLORS[i % CHART_COLORS.length] }))
  const visible = all.filter((s) => !hidden.includes(s.key))
  const bars = visible.filter((s) => s.type === "bar")
  const names = data.map((row) => formatIndex(String(row[index])))
  const few = names.length <= FEW
  const rowAt = (value: string) => data.findIndex((row) => String(row[index]) === value)
  const endOf = (s: { key: string; label: string }) => (endText ? (endText as Record<string, string | undefined>)[s.key] : endLabels ? s.label : undefined)

  /** Los puntos de una línea desde el primero que tiene cifra: en uno vacío, ECharts no sabría dónde empezar a escribir su nombre. */
  const pointsOf = (key: string, lying: boolean) => {
    const values = data.map((row) => numberIn(row, key))
    const start = values.findIndex((v) => v !== null)
    return start < 0 ? [] : values.map((v, i) => (lying ? [v, i] : [i, v])).slice(start)
  }

  /** Las barras se tumban cuando la palabra más larga no cabe debajo de la suya. */
  const lies = (width: number) =>
    type === "bar" && (horizontal ?? (few && Math.max(0, ...names.flatMap((n) => n.split(" ")).map(textWidth)) > (width - 40) / names.length - 8))

  /** El extremo redondeado es solo de la punta: en una pila, del último tramo con algo. */
  const isTip = (i: number, key: string, stack?: string) => {
    const pile = stack ? bars.filter((s) => s.stack === stack && numberIn(data[i], s.key)) : []
    return !pile.length || pile[pile.length - 1].key === key
  }

  /** Hasta dónde llega una fila, hacia arriba y hacia abajo: en una pila, la suma de sus tramos. */
  const piled = (row: Row) => {
    const reach: Record<string, [number, number]> = {}
    for (const { key, stack } of visible) {
      const value = numberIn(row, key) ?? 0
      ;(reach[stack ? `pila ${stack}` : key] ??= [0, 0])[value < 0 ? 1 : 0] += value
    }
    return Object.values(reach).flat()
  }

  const option = (width: number): EChartsOption => {
    const lying = lies(width)
    const written = bars.length === 1 && visible.length === 1 && (few || lying)
    const lines = visible.filter((s) => s.type !== "bar")
    const values = [...data.flatMap(piled), target?.value ?? 0]
    const [lowest, highest] = [Math.min(...values), Math.max(...values)]
    const wide = width >= WIDE && !lying
    const lastOf = (s: { key: string }) => numberIn(data[data.length - 1], s.key)
    /** A esta altura, dos nombres se pisarían. */
    const touching = (a: number, b: number) => Math.abs(a - b) * height <= 20 * (highest - lowest)
    // Solo las líneas que llegan al final: el nombre de una que acaba antes taparía a las demás.
    const reaching = wide ? lines.filter((s) => endOf(s) && lastOf(s) !== null) : []
    // Si dos se juntan, ninguno: la leyenda ya los dice. Con cifra (`endText`) se quedan, y ECharts los separa.
    const ends = !endText && reaching.some((a, i) => reaching.slice(i + 1).some((b) => touching(lastOf(a)!, lastOf(b)!))) ? [] : reaching
    // El del objetivo va con ellos, separado por ECharts si se junta con alguno. Si no hay ancho, está en la leyenda.
    const atRight = [...ends.map((s) => endOf(s)!), ...(wide && target ? [target.label] : [])]
    const right = Math.max(0, ...atRight.map(textWidth)) + 12
    /** Lo que ocupa cada punto a lo ancho. */
    const step = (width - Math.max(...[lowest, highest].map((v) => textWidth(formatAxis(v)))) - 8 - right) / names.length
    // Con barras, una línea acaba en medio de la última: el nombre empieza detrás, que encima la taparía.
    const beyond = bars.length ? step / 2 : 0

    /** El nombre de un punto crece hacia el lado en que las líneas le dejan sitio. */
    const alignOf = ({ at, label, below }: { at: number; label: string; below?: boolean }) => {
      const cells = (label.length * 6) / step
      const edge = bars.length ? 0.5 : 0
      const [before, after] = [at + edge >= cells, names.length - 1 - at + edge >= cells]
      if (!before && !after) return "center" as const
      const worst = (from: number, to: number) => {
        const near = data.slice(Math.max(0, from), to).flatMap((row) => lines.map((s) => numberIn(row, s.key))).filter((v) => v !== null)
        return below ? -Math.min(...near) : Math.max(...near)
      }
      const reach = Math.ceil(cells)
      return before && (!after || worst(at - reach, at) <= worst(at + 1, at + 1 + reach)) ? ("right" as const) : ("left" as const)
    }
    const category = {
      type: "category" as const,
      data: names,
      boundaryGap: bars.length > 0,
      inverse: lying,
      // Con cifras bajo cero, el cero se tiene que ver.
      axisLine: { show: lowest < 0, lineStyle: { color: fade("var(--muted-foreground)", 0.5) } },
      axisLabel: lying
        ? { interval: 0, width: width * 0.4, overflow: "break" as const, lineHeight: 14 }
        : few
          ? { interval: 0, width: (width - 40) / names.length - 8, overflow: "break" as const, lineHeight: 14 }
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
        right: atRight.length ? right : lying && written ? Math.max(...data.map((row) => textWidth(formatValue(numberIn(row, bars[0].key) ?? 0)))) + 8 : bars.length ? 8 : textWidth(names[names.length - 1] ?? "") / 2,
      },
      xAxis: lying ? value : category,
      yAxis: lying ? category : value,
      tooltip: {
        trigger: "axis",
        axisPointer: { type: bars.length ? "shadow" : "line" },
        formatter: (params) => {
          const first = [params].flat()[0]
          const row = data[Array.isArray(first?.value) ? Number(first.value[lying ? 1 : 0]) : first?.dataIndex]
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
                label: { show: written, position: lying ? ("right" as const) : ("top" as const), backgroundColor: "var(--card)", padding: [0, 3], formatter: (p: { dataIndex: number }) => formatValue(numberIn(data[p.dataIndex], s.key) ?? 0) },
                data: data.map((row, i) => ({ value: numberIn(row, s.key), itemStyle: { opacity: barOpacity(row), borderRadius: isTip(i, s.key, s.stack) ? (lying ? [0, 4, 4, 0] : [4, 4, 0, 0]) : 0 } })),
              }
            : {
                type: "line" as const,
                connectNulls: s.dashed,
                lineStyle: { type: s.dashed ? ([6, 4] as number[]) : ("solid" as const) },
                areaStyle: {
                  opacity: s.type === "area" && !s.dashed ? 1 : 0,
                  color: { type: "linear" as const, x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: fade(s.color, 0.18) }, { offset: 1, color: fade(s.color, 0) }] },
                },
                endLabel: { show: ends.includes(s), formatter: endOf(s), distance: beyond + 8, color: "var(--muted-foreground)" },
                labelLayout: { moveOverlap: "shiftY" as const },
                data: pointsOf(s.key, lying),
              }),
        })),
        // Las rayas y los puntos con nombre van aparte: no se apagan con ninguna serie y el eje siempre llega a ellos.
        ...(target
          ? [
              {
                id: "$target",
                type: "line" as const,
                silent: true,
                symbol: "none",
                lineStyle: { width: 0 },
                emphasis: { disabled: true, lineStyle: { width: 0 } },
                data: data.map(() => target.value),
                // Por encima de su raya, que está en 5: el fondo del nombre la tapa.
                z: 6,
                markLine: { data: [{ [lying ? "xAxis" : "yAxis"]: target.value, label: { show: false } }] },
                endLabel: { show: wide, formatter: target.label, distance: beyond + 4, color: "var(--muted-foreground)", backgroundColor: "var(--card)", padding: [2, 0, 2, 4] },
                labelLayout: { moveOverlap: "shiftY" as const },
              },
            ]
          : []),
        {
          id: "$reference",
          type: "line" as const,
          silent: true,
          symbol: "none",
          lineStyle: { width: 0 },
          emphasis: { disabled: true, lineStyle: { width: 0 } },
          data: data.map((row) => points.find((p) => p.index === String(row[index]))?.value ?? null),
          markLine: {
            data: marker ? [{ xAxis: rowAt(marker.index), lineStyle: { type: "solid" as const, width: 1, color: fade("var(--muted-foreground)", 0.5) }, label: { formatter: marker.label, position: "end" as const } }] : [],
          },
          markPoint: {
            silent: true,
            symbol: "circle",
            symbolSize: 10,
            // Con el fondo de la tarjeta, ninguna línea cruza el nombre.
            label: { formatter: "{b}", color: "var(--foreground)", backgroundColor: "var(--card)", borderRadius: 4, padding: [2, 4], distance: 4 },
            data: points
              .map((p) => ({ ...p, at: rowAt(p.index) }))
              .filter((p) => p.at >= 0)
              .map((p) => ({
                name: p.label,
                coord: [p.at, p.value],
                itemStyle: { color: p.color ?? "var(--foreground)", borderColor: "var(--card)", borderWidth: 2 },
                label: { position: p.below ? ("bottom" as const) : ("top" as const), align: alignOf(p) },
              })),
          },
        },
      ],
    }
  }

  return (
    <div className={cn("@container relative w-full", className)}>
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
      {(all.length > 1 || target) && <SeriesLegend items={all.length > 1 ? all : []} hidden={hidden} onHiddenChange={onHiddenChange ?? setOwnHidden} target={target?.label} />}
    </div>
  )
}

/** Cómo cambia algo con el tiempo: una línea por serie, con su relleno suave. */
export const AreaChart = <Row extends object>(props: AreaChartProps<Row>) => <SeriesChart type="area" {...props} />

/** Comparar cantidades: por categoría, por día o apiladas. */
export const BarChart = <Row extends object>(props: BarChartProps<Row>) => <SeriesChart type="bar" {...props} />
