type Core = typeof import("echarts/core")

let loading: Promise<Core> | undefined

/**
 * ECharts se baja al pintar la primera gráfica, y solo con las piezas que usan las nuestras. Si una pantalla necesita otra,
 * la añade ella: `use([RadarChart])`, con `use` de `echarts/core` y `RadarChart` de `echarts/charts`.
 */
export function loadECharts(): Promise<Core> {
  // Cada `import()` saca por su nombre lo que quiere: así quien monta la app deja fuera el resto de la librería.
  loading ??= Promise.all([
    import("echarts/core"),
    import("echarts/charts").then(({ BarChart, FunnelChart, HeatmapChart, LineChart, PieChart }) => [BarChart, FunnelChart, HeatmapChart, LineChart, PieChart]),
    import("echarts/components").then(({ GridComponent, MarkAreaComponent, MarkLineComponent, MarkPointComponent, TooltipComponent, VisualMapContinuousComponent }) => [
      GridComponent,
      MarkAreaComponent,
      MarkLineComponent,
      MarkPointComponent,
      TooltipComponent,
      VisualMapContinuousComponent,
    ]),
    import("echarts/features").then(({ LabelLayout }) => [LabelLayout]),
    import("echarts/renderers").then(({ SVGRenderer }) => [SVGRenderer]),
  ]).then(([core, ...parts]) => {
    core.use(parts.flat())
    return core
  })
  // Sin red a la primera, la siguiente gráfica lo vuelve a intentar.
  loading.catch(() => (loading = undefined))
  return loading
}
