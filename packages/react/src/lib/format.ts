import { getLocale } from "./locale"

/** 1234.5 → «1.234,5». Un decimal como mucho si no se pide otra cosa; el cero nunca lleva signo. */
export const formatNumber = (n: number, options: Intl.NumberFormatOptions = {}): string =>
  // En es-ES Intl no agrupa los números de cuatro cifras si no se le pide; TypeScript aún no conoce estos valores.
  new Intl.NumberFormat(getLocale(), { maximumFractionDigits: 1, useGrouping: "always", signDisplay: "negative", ...options } as Intl.NumberFormatOptions)
    .format(n)
    .replace("-", "−")

/** Lo escrito a mano: «1.250,50», «1250,5» y «1250.5» son 1250.5. `null` si no es un número. */
export function parseNumber(text: string): number | null {
  const [group, decimal] = formatNumber(12345.6).replace(/\d/g, "")
  const typed = text.replace(/\s/g, "").replace("−", "-")
  // «1.250» son mil doscientos cincuenta; «2.5», dos y medio.
  const grouped = new RegExp(`^-?[1-9]\\d{0,2}(\\${group}\\d{3})+(\\${decimal}\\d*)?$`).test(typed)
  const plain = (grouped ? typed.split(group).join("") : typed).replace(",", ".")
  return /^-?(\d+\.?\d*|\.\d+)$/.test(plain) ? Number(plain) : null
}

/** 1234.5 → «1.234,50 €». */
export const formatMoney = (value: number, currency = "EUR", options: Intl.NumberFormatOptions = {}): string =>
  formatNumber(value, { style: "currency", currency, maximumFractionDigits: 2, ...options })

/** Céntimos enteros → «1.234,56 €». */
export const formatMoneyCents = (cents: number, currency = "EUR"): string => formatMoney(cents / 100, currency)

/** Parte de un total → «24 %». */
export const formatPercent = (part: number, total: number, digits = 0): string =>
  formatNumber(total > 0 ? part / total : 0, { style: "percent", maximumFractionDigits: digits })

/** Una fecha en el idioma de la app; una rota, una raya. */
const write = (date: Date, options: Intl.DateTimeFormatOptions): string =>
  Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(getLocale(), options).format(date)

/** El año, solo si alguna no es del de ahora. */
const yearIfOther = (...dates: Date[]): Intl.DateTimeFormatOptions =>
  dates.every((date) => date.getFullYear() === new Date().getFullYear()) ? {} : { year: "numeric" }

/** «01/11/2026». */
export const formatDate = (date: Date): string => write(date, { day: "2-digit", month: "2-digit", year: "numeric" })

/** «16:13», en 24 horas en todos los idiomas. */
export const formatTime = (date: Date): string => write(date, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })

/** «29 ago», y «29 ago 2025» si no es de este año. */
export const formatShortDate = (date: Date): string => write(date, { day: "numeric", month: "short", ...yearIfOther(date) })

/** «29 ago, 16:13». */
export const formatDateTime = (date: Date): string =>
  Number.isNaN(date.getTime()) ? "—" : `${formatShortDate(date)}, ${formatTime(date)}`

/** «jue, 5 nov». */
export const formatWeekdayDate = (date: Date): string => write(date, { weekday: "short", day: "numeric", month: "short" })

/** «Noviembre de 2026»: va en un título o en una opción, así que abre con mayúscula. */
export const formatMonth = (date: Date): string => capFirst(write(date, { month: "long", year: "numeric" }))

/** «Jueves», o «Jue». */
export const formatWeekday = (date: Date, weekday: "long" | "short" = "long"): string => capFirst(write(date, { weekday }))

/** De «Lunes» a «Domingo» (el 1 de enero de 2024 fue lunes). */
export const weekdayNames = (weekday: "long" | "short" = "long"): string[] =>
  Array.from({ length: 7 }, (_, i) => formatWeekday(new Date(2024, 0, 1 + i), weekday))

/** «2 – 8 nov», «30 nov – 6 dic»: los siete días que empiezan en `start`. */
export const formatWeek = (start: Date): string => {
  if (Number.isNaN(start.getTime())) return "—"
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 6)
  const text = new Intl.DateTimeFormat(getLocale(), { day: "numeric", month: "short", ...yearIfOther(start, end) }).formatRange(start, end)
  return text.replace(/\s*–\s*/, " – ")
}

/** El día en una cronología: «Hoy», «Ayer», «Martes» y, desde hace una semana, «5 nov». Con `inline`, en mitad de una frase: «martes». */
export const formatDayHeading = (
  date: Date,
  { inline = false, today = inline ? "hoy" : "Hoy", yesterday = inline ? "ayer" : "Ayer" }: { inline?: boolean; today?: string; yesterday?: string } = {},
): string => {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  const days = Math.round((midnight(new Date()) - midnight(date)) / 86_400_000)
  if (days === 0) return today
  if (days === 1) return yesterday
  if (days < 1 || days > 6) return formatShortDate(date)
  return inline ? write(date, { weekday: "long" }) : formatWeekday(date)
}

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
