import { getLocale } from "./locale"

/** 1234.5 → «1.234,5». Un decimal como mucho si no se pide otra cosa. */
export const formatNumber = (n: number, options: Intl.NumberFormatOptions = {}): string =>
  // En es-ES Intl no agrupa los números de cuatro cifras si no se le pide; TypeScript aún no conoce "always".
  new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1, useGrouping: "always", ...options } as Intl.NumberFormatOptions).format(n)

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
