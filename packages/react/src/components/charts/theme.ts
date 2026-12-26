/** La paleta de las gráficas, en su orden. */
export const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"] as const

/** El mismo color, más transparente: `fade("var(--chart-1)", 0.18)`. */
export const fade = (color: string, alpha: number): string => `color-mix(in srgb, ${color} ${Math.max(alpha * 100, 0.1)}%, transparent)`

/** La muestra de una línea discontinua en la leyenda y en el globo: dos rayas. */
export const dashes = (color: string): string => `linear-gradient(90deg, ${color} 0 4px, transparent 4px 6px, ${color} 6px)`

/** «color(srgb 1 0.5 0 / 0.5)», que es como el navegador da el resultado de `color-mix()`, en el rgb que entiende ECharts. */
export function toRgb(computed: string): string | null {
  if (/^rgba?\(/.test(computed)) return computed
  const m = /^color\(srgb (\S+) (\S+) (\S+?)(?: \/ (\S+))?\)$/.exec(computed)
  if (!m) return null
  const [r, g, b] = m.slice(1, 4).map((v) => Math.round(Math.min(1, Math.max(0, Number(v))) * 255))
  const alpha = m[4] === undefined ? 1 : Math.round(Number(m[4]) * 1000) / 1000
  return alpha === 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha})`
}

const CSS_COLOR = /^(var|color-mix|color|oklch|oklab|lch|lab)\(.*\)$/

/** Copia de `value` con los colores de CSS cambiados por lo que devuelve `read`. Funciones y elementos se quedan como están. */
export function withRealColors<T>(value: T, read: (color: string) => string): T {
  if (typeof value === "string") return (CSS_COLOR.test(value) ? read(value) : value) as T
  if (Array.isArray(value)) return value.map((v) => withRealColors(v, read)) as T
  if (value === null || typeof value !== "object" || value instanceof Node) return value
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withRealColors(v, read)])) as T
}

/**
 * ECharts solo entiende rgb y hexadecimal. Cambia cada color del tema (`var(--chart-1)`, `color-mix(…)`) por el que tiene
 * dentro de `box`, que no es el mismo en claro que en oscuro.
 */
export function paintIn<T>(box: HTMLElement, option: T): T {
  const probe = box.ownerDocument.createElement("span")
  probe.hidden = true
  box.append(probe)
  const seen = new Map<string, string>()
  const read = (color: string) => {
    let real = seen.get(color)
    if (real === undefined) {
      probe.style.color = ""
      probe.style.color = `color-mix(in srgb, ${color}, ${color})`
      real = toRgb(getComputedStyle(probe).color) ?? color
      seen.set(color, real)
    }
    return real
  }
  const painted = withRealColors(option, read)
  probe.remove()
  return painted
}

/** El tema de Autonex para ECharts. La letra es la de la caja donde se pinta. */
export function chartTheme(box: HTMLElement) {
  const { fontFamily, fontSize } = getComputedStyle(box)
  const text = { fontFamily, fontSize: parseFloat(fontSize) || 12 }
  const muted = { ...text, color: "var(--muted-foreground)" }
  const axis = { axisLine: { show: false }, axisTick: { show: false }, axisLabel: { ...muted, margin: 12 }, nameTextStyle: muted, splitArea: { show: false } }
  const grid = { splitLine: { show: true, lineStyle: { color: "var(--border)", type: "solid" } } }
  const noGrid = { splitLine: { show: false } }
  const label = { label: { ...muted, textBorderWidth: 0 } }
  const cut = (borderRadius: number) => ({ borderColor: "var(--card)", borderWidth: 2, borderRadius })
  const reference = { symbol: "none", silent: true, lineStyle: { color: "var(--muted-foreground)", type: [6, 4], width: 1.5 }, label: { ...muted, position: "insideEndTop" } }
  return {
    color: [...CHART_COLORS],
    backgroundColor: "transparent",
    textStyle: { ...text, color: "var(--foreground)" },
    categoryAxis: { ...axis, ...noGrid },
    timeAxis: { ...axis, ...noGrid },
    valueAxis: { ...axis, ...grid },
    logAxis: { ...axis, ...grid },
    grid: { left: 0, right: 0, top: 8, bottom: 4, outerBoundsMode: "same", outerBoundsContain: "axisLabel" },
    legend: { bottom: 0, icon: "circle", itemWidth: 8, itemHeight: 8, itemGap: 16, textStyle: muted },
    tooltip: {
      confine: true,
      textStyle: { ...text, fontWeight: "normal" },
      // El globo es el de shadcn/ui: las clases ganan a los estilos que pone ECharts. Vacío (aún sin usar) no se ve.
      className:
        "empty:hidden rounded-xl! border-0! bg-popover! px-2.5! py-1.5! font-sans! text-xs! text-popover-foreground! shadow-lg! ring-1! ring-foreground/5! dark:ring-foreground/10!",
      axisPointer: { lineStyle: { color: "var(--border)", type: "solid" }, shadowStyle: { color: fade("var(--foreground)", 0.04) } },
    },
    visualMap: { textStyle: muted, inRange: { color: ["var(--chart-heat-1)", "var(--chart-heat-2)", "var(--chart-heat-3)"] } },
    line: { symbol: "circle", symbolSize: 8, showSymbol: false, lineStyle: { width: 2 }, itemStyle: { borderColor: "var(--card)", borderWidth: 2 }, emphasis: { scale: false, lineStyle: { width: 2 } }, markLine: reference, ...label },
    bar: { barMaxWidth: 24, itemStyle: { borderRadius: [4, 4, 0, 0] }, emphasis: { disabled: true }, markLine: reference, ...label },
    pie: { itemStyle: cut(4), emphasis: { scale: false }, ...label },
    funnel: { itemStyle: { borderWidth: 0 }, emphasis: { label: { ...text } }, ...label },
    heatmap: { itemStyle: cut(3), ...label },
  }
}
