import { formatMoney, formatNumber } from "../../lib/format";
import { getLocale } from "../../lib/locale";

/**
 * Cómo se escriben las cifras de Finanzas, sobre `lib/format`: los valores llegan calculados de la API (céntimos,
 * meses «2026-11») y aquí solo se redondean y se escriben en el idioma de `setLocale`.
 */

/** Importe escrito a mano («1.250,50») → céntimos enteros, sin pasar por coma flotante. */
export type EurosInputError = "empty" | "format" | "decimals" | "notPositive" | "tooBig";
export function parseEurosToCents(
  input: string,
  maxCents = Number.MAX_SAFE_INTEGER,
): { cents: number; error: null } | { cents: null; error: EurosInputError } {
  const raw = input.replace(/[\s\u00a0€]/g, "");
  if (raw === "") return { cents: null, error: "empty" };
  if (/^[-−]/.test(raw)) return { cents: null, error: "notPositive" };
  const m = /^(\d+|\d{1,3}(?:\.\d{3})+)(?:,(\d*))?$/.exec(raw);
  if (!m) return { cents: null, error: "format" };
  const fraction = m[2] ?? "";
  if (fraction.length > 2) return { cents: null, error: "decimals" };
  const whole = m[1].replace(/\./g, "").replace(/^0+(?=\d)/, "");
  if (whole.length > 13) return { cents: null, error: "tooBig" };
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (cents <= 0) return { cents: null, error: "notPositive" };
  if (cents > maxCents) return { cents: null, error: "tooBig" };
  return { cents, error: null };
}

const euros = (cents: number, options: Intl.NumberFormatOptions = {}): string =>
  formatMoney(cents / 100, "EUR", { minimumFractionDigits: 0, maximumFractionDigits: 0, ...options });

/** Céntimos → «8.755 €»: en las cifras de Finanzas los céntimos solo hacen ruido. */
export const formatCentsRound = (cents: number): string => euros(cents);

/** Con su signo: «+3.410 €», «−1.200 €». */
export const formatCentsSigned = (cents: number): string => euros(cents, { signDisplay: "exceptZero" });

/** En miles, para ejes y etiquetas: «49,5 mil €», «1 M€». */
export const formatCentsCompact = (cents: number): string => euros(cents, { notation: "compact", maximumFractionDigits: 1 });

/** Para tablas, sin el símbolo (lo dice la cabecera) y los negativos entre paréntesis: «1.235», «(1.235)», «–» si es cero. */
export const formatAccounting = (cents: number | null | undefined): string => {
  if (cents === null || cents === undefined) return "";
  const value = Math.round(cents / 100);
  if (value === 0) return "–";
  const text = formatNumber(Math.abs(value));
  return value < 0 ? `(${text})` : text;
};

/** Para tablas, con su signo y sin el símbolo: «+1.235», «−1.235». */
export const formatSignedPlain = (cents: number): string => formatNumber(Math.round(cents / 100), { signDisplay: "exceptZero" });

const month = (ym: string, options: Intl.DateTimeFormatOptions): string => {
  const m = /^(\d{4})-(\d{2})$/.exec(ym);
  return m ? new Intl.DateTimeFormat(getLocale(), options).format(new Date(Number(m[1]), Number(m[2]) - 1, 1)) : ym;
};

/** «2026-11» → «nov 26». */
export const formatMonthAxis = (ym: string): string => month(ym, { month: "short", year: "2-digit" });

/** «2026-11» → «noviembre de 2026». */
export const formatMonthLong = (ym: string): string => month(ym, { month: "long", year: "numeric" });

/** «2026-11» → «noviembre», para frases del año en curso. */
export const formatMonthName = (ym: string): string => month(ym, { month: "long" });

/** Primera letra en mayúscula («Noviembre de 2026»), sin `capitalize` de CSS que pondría «De». */
export const capFirst = (s: string): string => (s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s);

export { formatDay as formatDayShort } from "../../lib/format";

/** Periodo de Tesorería: el mes «2026-11-01» → «Nov 26»; las semanas ya traen su etiqueta. */
export const formatPeriodAxis = (p: { start: string; label: string }, horizon: "months" | "weeks"): string =>
  horizon === "months" ? capFirst(formatMonthAxis(p.start.slice(0, 7))) : p.label;

/** «166 mil € en mar 27». */
export const milestoneLabel = (m: { month: string; arr_cents: number }): string => `${formatCentsCompact(m.arr_cents)} en ${formatMonthAxis(m.month)}`;
