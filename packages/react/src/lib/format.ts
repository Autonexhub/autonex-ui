import { getLocale } from "./locale"

/** 1234.5 → «1.234,5». Un decimal como mucho si no se pide otra cosa; el cero nunca lleva signo. */
export const formatNumber = (n: number, options: Intl.NumberFormatOptions = {}): string =>
  // En es-ES Intl no agrupa los números de cuatro cifras si no se le pide; TypeScript aún no conoce estos valores.
  new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1, useGrouping: "always", signDisplay: "negative", ...options } as Intl.NumberFormatOptions)
    .format(n)
    .replace("-", "−")

/** 1234.5 → «1.234,50 €». */
export const formatMoney = (value: number, currency = "EUR", options: Intl.NumberFormatOptions = {}): string =>
  formatNumber(value, { style: "currency", currency, maximumFractionDigits: 2, ...options })

/** Céntimos enteros → «1.234,56 €». */
export const formatMoneyCents = (cents: number, currency = "EUR"): string => formatMoney(cents / 100, currency)

/** Parte de un total → «24 %». */
export const formatPercent = (part: number, total: number, digits = 0): string =>
  formatNumber(total > 0 ? part / total : 0, { style: "percent", maximumFractionDigits: digits })

/** «01/11/2026». */
export const formatDate = (date: Date): string =>
  new Intl.DateTimeFormat(getLocale(), { day: "2-digit", month: "2-digit", year: "numeric" }).format(date)

/** «01/11/2026 – 15/11/2026»; un solo día si coinciden y «…» en el lado sin fecha. */
export const formatDateRange = (from?: Date, to?: Date): string => {
  const [a, b] = [from, to].map((d) => (d ? formatDate(d) : "…"))
  return a === b ? a : `${a} – ${b}`
}

/** «2026-11-03» (con hora o sin ella) → «3 nov». */
export const formatDay = (ymd: string): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(ymd)
  if (!m) return ymd
  return new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "short" }).format(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
}

/** «diciembre de 2026» → «Diciembre de 2026», para las fechas que abren línea. */
export const capFirst = (s: string): string => s.charAt(0).toLocaleUpperCase(getLocale()) + s.slice(1)

/** 142 segundos → «2 min 22 s»; desde una hora, sin segundos. */
export const formatDuration = (seconds: number): string => {
  const total = Math.round(seconds)
  const [h, m, s] = [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
  const parts = h ? [`${h} h`, m > 0 && `${m} min`] : [m > 0 && `${m} min`, (s > 0 || m === 0) && `${s} s`]
  return parts.filter(Boolean).join(" ")
}

/** Lo que ocupa un archivo: 1.258.291 → «1,2 MB». */
export const formatFileSize = (bytes: number): string => {
  const units = ["B", "KB", "MB", "GB"]
  const i = bytes > 0 ? Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1) : 0
  return `${formatNumber(bytes / 1024 ** i)} ${units[i]}`
}
