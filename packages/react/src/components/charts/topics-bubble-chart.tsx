import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { hierarchy, pack } from "d3-hierarchy"
import { Plus, Minus, ArrowCounterClockwise } from "@phosphor-icons/react"
import { cn } from "../../lib/utils"
import { formatNumber } from "../../lib/format"
import { ChartEmpty } from "./chart-empty"
import { DataTable } from "./data-table"
import { CHART_COLORS } from "./theme"
import { Button } from "../ui/button"
import { Skeleton } from "../ui/skeleton"
import {
  Tooltip as UiTooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip"

export interface TopicData {
  name: string
  count: number
}

export interface TopicsBubbleChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string
  count: string
  noData: string
  zoomIn: string
  zoomOut: string
  reset: string
}

export const DEFAULT_TOPICS_BUBBLE_CHART_LABELS: TopicsBubbleChartLabels = {
  chart: "Temas principales",
  count: "Conversaciones",
  noData: "Sin datos",
  zoomIn: "Acercar",
  zoomOut: "Alejar",
  reset: "Restablecer",
}

export interface TopicsBubbleChartProps {
  data: TopicData[]
  height?: number
  /** Acercar con la rueda o los botones y mover arrastrando. */
  zoomable?: boolean
  loading?: boolean
  labels?: Partial<TopicsBubbleChartLabels>
}

type Datum = { topic?: string; value?: number; children?: { topic: string; value: number }[] }

/** La letra más pequeña que se usa. */
const MIN_FONT_PX = 12

const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))

/** De qué se habla: cuanto más grande la burbuja, más conversaciones. */
export const TopicsBubbleChart = ({
  data,
  height = 320,
  zoomable = false,
  loading = false,
  labels: labelsProp,
}: TopicsBubbleChartProps) => {
  const labels = { ...DEFAULT_TOPICS_BUBBLE_CHART_LABELS, ...labelsProp }
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const [size, setSize] = useState(380)
  const [transform, setTransform] = useState({ k: 1, x: 0, y: 0 })

  // Oculta (una pestaña sin abrir) no tiene ancho: las burbujas esperan a que lo tenga.
  const containerRef = useCallback(
    (el: HTMLDivElement) => {
      const measure = () => setSize(Math.min(el.offsetWidth, height))
      measure()
      const observer = new ResizeObserver(measure)
      observer.observe(el)
      return () => observer.disconnect()
    },
    [height],
  )

  useEffect(() => {
    const el = svgRef.current
    if (!el || !zoomable) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const rect = el.getBoundingClientRect()
      const mx = ((e.clientX - rect.left) / rect.width) * size
      const my = ((e.clientY - rect.top) / rect.height) * size
      setTransform((prev) => {
        const k = clamp(prev.k * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 1, 6)
        const f = k / prev.k
        return { k, x: mx - (mx - prev.x) * f, y: my - (my - prev.y) * f }
      })
    }
    el.addEventListener("wheel", onWheel, { passive: false })
    return () => el.removeEventListener("wheel", onWheel)
  }, [zoomable, size])

  const zoomBy = (f: number) =>
    setTransform((prev) => {
      const k = clamp(prev.k * f, 1, 6)
      const c = size / 2
      const r = k / prev.k
      return { k, x: c - (c - prev.x) * r, y: c - (c - prev.y) * r }
    })

  const topics = useMemo(() => data.map((d) => ({ topic: d.name, value: d.count })), [data])

  const nodes = useMemo(() => {
    if (topics.length === 0 || size === 0) return []
    const root = hierarchy<Datum>({ children: topics }).sum((d) => d.value ?? 0)
    return pack<Datum>().size([size, size]).padding(4)(root).leaves()
  }, [topics, size])

  if (loading) {
    return (
      <div className="relative flex w-full items-center justify-center" style={{ height }}>
        <div className="flex items-end gap-3">
          <Skeleton className="size-16 rounded-full" />
          <Skeleton className="size-28 rounded-full" />
          <Skeleton className="size-20 rounded-full" />
          <Skeleton className="size-12 rounded-full" />
        </div>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return <ChartEmpty title={labels.noData} height={height} />
  }

  return (
    <TooltipProvider delayDuration={150}>
      <div ref={containerRef} className="relative w-full" style={{ height }}>
        <svg
          ref={svgRef}
          role="img"
          aria-label={labels.chart}
          viewBox={`0 0 ${size} ${size}`}
          className={cn("size-full select-none", zoomable && "cursor-grab touch-none active:cursor-grabbing")}
          onPointerDown={(e) => {
            if (!zoomable) return
            drag.current = { x: e.clientX, y: e.clientY }
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (!zoomable || !drag.current) return
            const rect = e.currentTarget.getBoundingClientRect()
            const dx = ((e.clientX - drag.current.x) / rect.width) * size
            const dy = ((e.clientY - drag.current.y) / rect.height) * size
            drag.current = { x: e.clientX, y: e.clientY }
            setTransform((p) => ({ ...p, x: p.x + dx, y: p.y + dy }))
          }}
          onPointerUp={() => (drag.current = null)}
        >
          <g transform={`translate(${transform.x} ${transform.y}) scale(${transform.k})`}>
            {nodes.map((n, i) => {
              const longest = Math.max(...(n.data.topic ?? "").split(" ").map((word) => word.length))
              // Nunca menos de 12 px en pantalla: el nombre que no cabe a ese tamaño espera a que se acerque.
              const smallest = MIN_FONT_PX / transform.k
              const widest = (n.r * 1.75) / (longest * 0.56)
              const fontSize = Math.min(20, Math.max(smallest, n.r / 2.8), widest)
              const fits = n.r >= smallest * 2.3 && widest >= smallest
              return (
                <g key={n.data.topic}>
                  <circle cx={n.x} cy={n.y} r={n.r} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.2} />
                  <UiTooltip>
                    <TooltipTrigger asChild>
                      <circle cx={n.x} cy={n.y} r={n.r} fill="transparent" className="cursor-pointer" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <span className="font-medium">{n.data.topic}</span>
                      <span className="tabular-nums opacity-70">{formatNumber(n.data.value ?? 0)}</span>
                    </TooltipContent>
                  </UiTooltip>
                  {fits && (
                    <foreignObject
                      x={n.x - n.r}
                      y={n.y - n.r}
                      width={n.r * 2}
                      height={n.r * 2}
                      className="pointer-events-none select-none"
                    >
                      <div className="flex size-full flex-col items-center justify-center px-1 text-center leading-tight" style={{ fontSize }}>
                        <span className="font-medium text-foreground">{n.data.topic}</span>
                        <span className="text-muted-foreground tabular-nums">{formatNumber(n.data.value ?? 0)}</span>
                      </div>
                    </foreignObject>
                  )}
                </g>
              )
            })}
          </g>
        </svg>
        <DataTable label={labels.chart} columns={[labels.count]} rows={data.map((d) => ({ name: d.name, cells: [formatNumber(d.count)] }))} />

        {zoomable && (
          <div className="absolute right-2 bottom-2 flex flex-col gap-1">
            <Button variant="outline" size="icon-sm" aria-label={labels.zoomIn} onClick={() => zoomBy(1.25)}>
              <Plus />
            </Button>
            <Button variant="outline" size="icon-sm" aria-label={labels.zoomOut} onClick={() => zoomBy(1 / 1.25)}>
              <Minus />
            </Button>
            <Button
              variant="outline"
              size="icon-sm"
              aria-label={labels.reset}
              onClick={() => setTransform({ k: 1, x: 0, y: 0 })}
            >
              <ArrowCounterClockwise />
            </Button>
          </div>
        )}
      </div>
    </TooltipProvider>
  )
}
