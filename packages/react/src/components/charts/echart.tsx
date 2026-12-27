import { Suspense, use, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type ReactNode } from "react"
import type { EChartsOption } from "echarts"
import type { EChartsType } from "echarts/core"
import { cn } from "../../lib/utils"
import { Skeleton } from "../ui/skeleton"
import { loadECharts } from "./echarts"
import { chartTheme, paintIn } from "./theme"

export interface EChartProps {
  /** Qué enseña la gráfica, en una frase. Lo dice el lector de pantalla. */
  label: string
  /** Opciones de ECharts, fijas o según el ancho en píxeles. Los colores, los del tema: `var(--chart-1)`. */
  option: EChartsOption | ((width: number) => EChartsOption)
  /** Alto en píxeles. */
  height?: number
  className?: string
}

interface ChartBoxProps extends EChartProps {
  /** Cuántos puntos se recorren con las flechas del teclado. */
  count?: number
  /** Cuántos se saltan con arriba y abajo, si van en filas. */
  stride?: number
  /** Eje de las categorías, si lo hay: el globo es de todo el punto y no de una sola pieza. */
  axis?: (width: number) => "x" | "y"
  /** Al pulsar un punto, con el ratón o con Intro. */
  onSelect?: (index: number) => void
  /** Los datos en una tabla, para quien no ve el dibujo. */
  children?: ReactNode
}

const watchTheme = (changed: () => void) => {
  const observer = new MutationObserver(changed)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] })
  return () => observer.disconnect()
}
const currentTheme = () => {
  const { className, dataset, style } = document.documentElement
  return [className, dataset.theme, style.cssText].join("|")
}

/** A qué punto lleva cada tecla. */
const STEP: Record<string, (at: number, last: number, stride: number) => number> = {
  ArrowRight: (at, last) => Math.min(at + 1, last),
  ArrowLeft: (at) => Math.max(at - 1, 0),
  ArrowDown: (at, last, stride) => (at < 0 ? 0 : at + stride > last ? at : at + stride),
  ArrowUp: (at, _, stride) => (at < 0 ? 0 : at < stride ? at : at - stride),
  Home: () => 0,
  End: (_, last) => last,
}

function Canvas({ label, option, height = 288, className, count = 0, stride = 1, axis, onSelect }: ChartBoxProps) {
  const echarts = use(loadECharts())
  const box = useRef<HTMLDivElement>(null)
  const chart = useRef<EChartsType | null>(null)
  const at = useRef(-1)
  const [width, setWidth] = useState(0)

  useLayoutEffect(() => {
    const el = box.current!
    const measure = () => setWidth(el.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => {
      observer.disconnect()
      chart.current?.dispose()
      chart.current = null
    }
  }, [])

  useEffect(() => {
    const el = box.current
    // Oculta (una pestaña sin abrir) no tiene ancho: espera a tenerlo.
    if (!el || !width) return
    if (chart.current) {
      if (chart.current.getWidth() !== width || chart.current.getHeight() !== height) chart.current.resize()
    } else chart.current = echarts.init(el, paintIn(el, chartTheme(el)), { renderer: "svg" })
    const { series, ...rest } = typeof option === "function" ? option(width) : option
    chart.current.setOption(
      paintIn(el, {
        animation: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        animationDuration: 400,
        animationDurationUpdate: 300,
        ...rest,
        // Con su nombre fijo, una serie que sigue se mueve hasta su dato nuevo y la que ya no está se va.
        series: [series ?? []].flat().map((s, i) => ({ id: String(s.name ?? i), ...s })),
      } as EChartsOption),
      { replaceMerge: ["series"] },
    )
  }, [echarts, option, width, height])

  const show = (index: number) => {
    const instance = chart.current
    if (!instance) return
    if (axis) {
      const along = axis(width)
      const [x, y] = instance.convertToPixel({ gridIndex: 0 }, along === "x" ? [index, 0] : [0, index]) as [number, number]
      instance.dispatchAction({ type: "showTip", ...(along === "x" ? { x, y: height / 2 } : { x: width / 2, y }) })
    } else {
      instance.dispatchAction({ type: "downplay" })
      instance.dispatchAction({ type: "highlight", seriesIndex: 0, dataIndex: index })
      instance.dispatchAction({ type: "showTip", seriesIndex: 0, dataIndex: index })
    }
    at.current = index
  }
  const hide = () => {
    chart.current?.dispatchAction({ type: "hideTip" })
    if (!axis) chart.current?.dispatchAction({ type: "downplay" })
    at.current = -1
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key in STEP) show(STEP[e.key](at.current, count - 1, stride))
    else if (e.key === "Escape" && at.current >= 0) hide()
    else if ((e.key === "Enter" || e.key === " ") && onSelect && at.current >= 0) onSelect(at.current)
    else return
    e.preventDefault()
    e.stopPropagation()
  }

  const onClick = (e: MouseEvent) => {
    const { left, top } = box.current!.getBoundingClientRect()
    const point = [e.clientX - left, e.clientY - top]
    if (!axis || !chart.current?.containPixel({ gridIndex: 0 }, point)) return
    const [x, y] = chart.current.convertFromPixel({ gridIndex: 0 }, point) as [number, number]
    onSelect?.(Math.min(count - 1, Math.max(0, Math.round(axis(width) === "x" ? x : y))))
  }

  return (
    <div
      ref={box}
      role="img"
      aria-label={label}
      className={cn("w-full rounded-2xl text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/30", onSelect && "[&_*]:cursor-pointer!", className)}
      style={{ height }}
      {...(count > 0 && { tabIndex: 0, onKeyDown, onBlur: hide })}
      onClick={onSelect && onClick}
    />
  )
}

/** La caja de todas las gráficas: baja ECharts, le da el tema, sigue el ancho y se deja recorrer con el teclado. */
export function ChartBox({ children, ...props }: ChartBoxProps) {
  // Otro tema, otros colores: se vuelve a pintar entera.
  const theme = useSyncExternalStore(watchTheme, currentTheme, () => "")
  return (
    <>
      <Suspense fallback={<Skeleton className="w-full" style={{ height: props.height ?? 288 }} />}>
        <Canvas key={theme} {...props} />
      </Suspense>
      {children}
    </>
  )
}

/** Cualquier gráfica de ECharts con el tema de Autonex, para lo que no cubran las que ya hay. */
export const EChart = (props: EChartProps) => <ChartBox {...props} />
