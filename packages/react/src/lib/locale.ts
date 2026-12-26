import type { DayPickerLocale } from "react-day-picker"
import { ca } from "react-day-picker/locale/ca"
import { enUS } from "react-day-picker/locale/en-US"
import { es } from "react-day-picker/locale/es"

let current = "es-ES"

/**
 * Idioma de las cifras, las fechas y los calendarios de toda la librería: «es-ES» (el de serie), «ca-ES», «en-US»… La
 * app lo pone al arrancar y cada vez que se cambia de idioma, antes de pintar. Los textos van aparte, por `labels`.
 */
export const setLocale = (tag: string): void => {
  current = tag || "es-ES"
}
export const getLocale = (): string => current

const CALENDARS: Record<string, DayPickerLocale> = { es, ca, en: enUS }

/** El mismo idioma para los calendarios. */
export const calendarLocale = (): DayPickerLocale => CALENDARS[current.slice(0, 2)] ?? es
