/** Números de la librería en español de España: coma decimal y punto de miles siempre («1.234,5»). */
export const formatNumber = (n: number, options: Intl.NumberFormatOptions = {}, locale = "es-ES"): string =>
  // En es-ES Intl no agrupa los de cuatro cifras si no se le pide; TypeScript aún no conoce "always".
  new Intl.NumberFormat(locale, { maximumFractionDigits: 1, useGrouping: "always", ...options } as Intl.NumberFormatOptions).format(n)

/** Parte de un total → «24 %». */
export const formatPercent = (part: number, total: number, digits = 0): string =>
  formatNumber(total > 0 ? part / total : 0, { style: "percent", maximumFractionDigits: digits })
