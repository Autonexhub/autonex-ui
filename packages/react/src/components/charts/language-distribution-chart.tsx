import { ChartEmpty } from "./chart-empty"
import { DonutChart } from "./donut-chart"

export interface LanguageStat {
  /** Código ISO: «es», «ca». */
  lang: string
  cnt: number
}

export interface LanguageDistributionChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string
  noData: string
  onlySpanish: string
  others: string
  /** Nombre de un idioma a partir de su código; el código en mayúsculas si no se conoce. */
  languageName: (lang: string) => string
}

const NAMES: Record<string, string> = {
  es: "Español",
  ca: "Catalán",
  eu: "Euskera",
  gl: "Gallego",
  en: "Inglés",
  fr: "Francés",
  de: "Alemán",
  pt: "Portugués",
  it: "Italiano",
  ro: "Rumano",
  ru: "Ruso",
  ar: "Árabe",
  zh: "Chino",
}

export const DEFAULT_LANGUAGE_DISTRIBUTION_CHART_LABELS: LanguageDistributionChartLabels = {
  chart: "Reparto por idioma",
  noData: "Sin datos",
  onlySpanish: "Todas las conversaciones han sido en español",
  others: "Otros",
  languageName: (lang) => NAMES[lang] ?? lang.toUpperCase(),
}

export interface LanguageDistributionChartProps {
  data: LanguageStat[]
  labels?: Partial<LanguageDistributionChartLabels>
}

/** En qué idiomas se habla, del más usado al que menos. A partir del sexto van juntos. */
export function LanguageDistributionChart({ data, labels: labelsProp }: LanguageDistributionChartProps) {
  const labels = { ...DEFAULT_LANGUAGE_DISTRIBUTION_CHART_LABELS, ...labelsProp }
  const sorted = [...data].sort((a, b) => b.cnt - a.cnt).map(({ lang, cnt }) => ({ label: labels.languageName(lang), value: cnt }))
  if (!sorted.length) return <ChartEmpty title={labels.noData} height={200} />
  if (data.length === 1 && data[0].lang === "es") return <ChartEmpty title={labels.onlySpanish} height={200} />
  const parts =
    sorted.length > 6 ? [...sorted.slice(0, 5), { label: labels.others, value: sorted.slice(5).reduce((sum, d) => sum + d.value, 0), color: "var(--muted-foreground)" }] : sorted
  return <DonutChart label={labels.chart} data={parts} />
}
