import { ChartEmpty } from "./chart-empty"
import { formatNumber, formatPercent } from "../../lib/format"
import { Progress } from "../ui/progress"
import type { CSSProperties } from "react"

export interface LanguageStat {
  lang: string
  cnt: number
}

export interface LanguageDistributionChartLabels {
  title: string
  noData: string
  onlySpanish: string
  /** Nombre visible de un idioma a partir de su código ISO. Por defecto: el mapa español, o el código en mayúsculas. */
  languageName: (lang: string) => string
}

const DEFAULT_LANGUAGE_NAMES: Record<string, string> = {
  es: "Español",
  en: "Inglés",
  fr: "Francés",
  de: "Alemán",
  pt: "Portugués",
  ru: "Ruso",
  it: "Italiano",
  ar: "Árabe",
  zh: "Chino",
  ro: "Rumano",
  ca: "Catalán",
}

export const DEFAULT_LANGUAGE_DISTRIBUTION_CHART_LABELS: LanguageDistributionChartLabels = {
  title: "Idiomas usados",
  noData: "Sin datos disponibles",
  onlySpanish: "Todas las conversaciones han sido en español.",
  languageName: (lang) => DEFAULT_LANGUAGE_NAMES[lang] ?? lang.toUpperCase(),
}

export interface LanguageDistributionChartProps {
  data: LanguageStat[]
  total: number
  labels?: Partial<LanguageDistributionChartLabels>
}

// Sin banderas ni código: el idioma se identifica por su nombre.
const BAR_COLORS = ["var(--chart-1)", "var(--chart-4)", "var(--chart-6)", "var(--chart-5)", "var(--chart-3)", "var(--chart-2)"]

export const LanguageDistributionChart = ({ data, total, labels: labelsProp }: LanguageDistributionChartProps) => {
  const labels = { ...DEFAULT_LANGUAGE_DISTRIBUTION_CHART_LABELS, ...labelsProp }
  const onlySpanish = data.length === 1 && data[0].lang === "es"

  if (!data.length || onlySpanish) {
    return (
      <div>
        <h3 className="mb-4 text-base font-medium text-foreground">{labels.title}</h3>
        <ChartEmpty title={onlySpanish ? labels.onlySpanish : labels.noData} height={160} />
      </div>
    )
  }

  return (
    <div>
      <h3 className="mb-4 text-base font-medium text-foreground">{labels.title}</h3>
      <div className="flex flex-col gap-3">
        {data.map((item, i) => {
          const name = labels.languageName(item.lang)
          const share = total > 0 ? Math.round((item.cnt / total) * 1000) / 10 : 0
          const color = BAR_COLORS[i % BAR_COLORS.length]
          return (
            <div key={item.lang} className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-foreground">{name}</span>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {formatNumber(item.cnt)} ({formatPercent(item.cnt, total, 1)})
                </span>
              </div>
              <Progress
                value={Math.max(share, 1)}
                aria-label={name}
                aria-valuenow={share}
                className="*:data-[slot=progress-indicator]:bg-(--bar)"
                style={{ "--bar": color } as CSSProperties}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
