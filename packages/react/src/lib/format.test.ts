import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  formatDate, formatDateRange, formatDateTime, formatDay, formatDayHeading, formatDuration, formatFileSize, formatMoney, formatMoneyCents,
  formatMonth, formatNumber, formatPercent, formatShortDate, formatTime, formatWeek, formatWeekday, formatWeekdayDate, parseNumber, weekdayNames,
} from "./format"
import { calendarLocale, getLocale, setLocale } from "./locale"

const plain = (s: string) => s.replace(/\u00a0/g, " ")

afterEach(() => setLocale("es-ES"))

describe("setLocale", () => {
  it("de serie es español, y cambia cifras, fechas y calendarios a la vez", () => {
    expect(getLocale()).toBe("es-ES")
    expect(calendarLocale().code).toBe("es")
    setLocale("en-US")
    expect(formatNumber(1234.5)).toBe("1,234.5")
    expect(formatDate(new Date(2026, 10, 1))).toBe("11/01/2026")
    expect(calendarLocale().code).toBe("en-US")
    setLocale("ca-ES")
    expect(calendarLocale().code).toBe("ca")
  })
  it("un idioma sin calendario se queda en español", () => {
    setLocale("fr-FR")
    expect(calendarLocale().code).toBe("es")
  })
})

describe("formatNumber", () => {
  it("coma decimal y punto de miles también en los números de cuatro cifras", () => {
    expect(formatNumber(9.2)).toBe("9,2")
    expect(formatNumber(1234.56)).toBe("1.234,6")
    expect(formatNumber(5)).toBe("5")
  })
  it("con decimales fijos", () => {
    expect(formatNumber(3, { minimumFractionDigits: 2, maximumFractionDigits: 2 })).toBe("3,00")
  })
})

describe("parseNumber", () => {
  it.each([["1.250,50", 1250.5], ["1250,5", 1250.5], ["1250.5", 1250.5], ["1.250", 1250], ["2.5", 2.5], ["0.125", 0.125], [" 12 000 ", 12000], ["−3,5", -3.5], ["-3", -3], ["12.", 12], [",5", 0.5]])("«%s» es %d", (text, expected) => {
    expect(parseNumber(text)).toBe(expected)
  })

  it.each(["", "  ", "doce", "1.2.3", "1,2,3", "12 €", "1.25,00"])("«%s» no es un número", (text) => {
    expect(parseNumber(text)).toBeNull()
  })

  it("en inglés, la coma es la de los miles", () => {
    setLocale("en-US")
    expect(["1,250.50", "1,250", "35,5"].map(parseNumber)).toEqual([1250.5, 1250, 35.5])
  })

  it("vuelve a leer lo que escribe `formatNumber`", () => {
    for (const locale of ["es-ES", "ca-ES", "en-US", "fr-FR"]) {
      setLocale(locale)
      for (const n of [0, 7, 999, 1250.5, -1250.5, 350000, 1234567.89]) expect(parseNumber(formatNumber(n, { maximumFractionDigits: 6 }))).toBe(n)
    }
  })
})

describe("signos", () => {
  it("el menos es el de las cifras, y lo que redondea a cero no lleva signo", () => {
    expect(formatNumber(-3.2)).toBe("−3,2")
    expect(formatNumber(-0.01)).toBe("0")
    expect(formatNumber(3, { signDisplay: "exceptZero" })).toBe("+3")
    expect(formatNumber(-0.01, { signDisplay: "exceptZero" })).toBe("0")
  })
})

describe("importes", () => {
  it("en euros o en céntimos, con dos decimales y miles agrupados", () => {
    expect(plain(formatMoney(1234.5))).toBe("1.234,50 €")
    expect(plain(formatMoney(0.075))).toBe("0,08 €")
    expect(plain(formatMoneyCents(-123456))).toBe("−1.234,56 €")
    expect(plain(formatMoney(3, "USD"))).toBe("3,00 US$")
  })
})

describe("formatPercent", () => {
  it("parte y total → «24 %»; sin total, 0", () => {
    expect(plain(formatPercent(120, 500))).toBe("24 %")
    expect(plain(formatPercent(1, 3, 1))).toBe("33,3 %")
    expect(plain(formatPercent(4, 0))).toBe("0 %")
  })
})

describe("formatDuration", () => {
  it("segundos → «2 min 22 s», sin las partes que sobran", () => {
    expect(formatDuration(142)).toBe("2 min 22 s")
    expect(formatDuration(120)).toBe("2 min")
    expect(formatDuration(45.6)).toBe("46 s")
    expect(formatDuration(0)).toBe("0 s")
    expect(formatDuration(3725)).toBe("1 h 2 min")
  })
})

describe("fechas", () => {
  it("«01/11/2026» y «1 nov»", () => {
    expect(formatDate(new Date(2026, 10, 1))).toBe("01/11/2026")
    expect(formatDay("2026-11-01")).toBe("1 nov")
    expect(formatDay("2026-11-01T23:30:00Z")).toBe("1 nov")
    expect(formatDay("sin fecha")).toBe("sin fecha")
  })
  it("un rango: los dos días, uno solo si coinciden y «…» en el lado abierto", () => {
    const uno = new Date(2026, 10, 1)
    const quince = new Date(2026, 10, 15, 18, 30)
    expect(formatDateRange(uno, quince)).toBe("01/11/2026 – 15/11/2026")
    expect(formatDateRange(uno, new Date(2026, 10, 1, 9))).toBe("01/11/2026")
    expect(formatDateRange(uno, undefined)).toBe("01/11/2026 – …")
    expect(formatDateRange(undefined, quince)).toBe("… – 15/11/2026")
  })
})

describe("horas, semanas, meses y días de la semana", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 10, 12, 10, 0))
  })
  afterEach(() => vi.useRealTimers())

  it("la hora, en 24 horas también en inglés", () => {
    expect(formatTime(new Date(2026, 7, 29, 0, 12))).toBe("00:12")
    setLocale("en-US")
    expect(formatTime(new Date(2026, 7, 29, 16, 13))).toBe("16:13")
  })
  it("el año sale solo si no es el de ahora", () => {
    expect(formatShortDate(new Date(2026, 7, 29))).toBe("29 ago")
    expect(formatShortDate(new Date(2025, 7, 29))).toBe("29 ago 2025")
    expect(formatDateTime(new Date(2026, 7, 29, 16, 13))).toBe("29 ago, 16:13")
  })
  it("una fecha rota es una raya", () => {
    const rota = new Date("nada")
    for (const format of [formatDate, formatTime, formatShortDate, formatDateTime, formatWeek]) expect(format(rota)).toBe("—")
  })
  it("el mes y el día de la semana abren con mayúscula", () => {
    expect(formatMonth(new Date(2026, 10, 1))).toBe("Noviembre de 2026")
    expect(formatWeekday(new Date(2026, 10, 12))).toBe("Jueves")
    expect(formatWeekdayDate(new Date(2026, 10, 12))).toBe("jue, 12 nov")
    expect(weekdayNames("short")[0]).toBe("Lun")
    expect(weekdayNames()[6]).toBe("Domingo")
  })
  it("una semana repite el mes solo si cambia, y en cada idioma va en su orden", () => {
    expect(formatWeek(new Date(2026, 10, 2))).toBe("2 – 8 nov")
    expect(formatWeek(new Date(2026, 10, 30))).toBe("30 nov – 6 dic")
    expect(formatWeek(new Date(2026, 11, 28))).toBe("28 dic 2026 – 3 ene 2027")
    setLocale("en-US")
    expect(formatWeek(new Date(2026, 10, 2))).toBe("Nov 2 – 8")
  })
  it("en una cronología: hoy, ayer, el día de la semana y, desde los siete días, la fecha", () => {
    expect(formatDayHeading(new Date(2026, 10, 12, 1))).toBe("Hoy")
    expect(formatDayHeading(new Date(2026, 10, 11, 23))).toBe("Ayer")
    expect(formatDayHeading(new Date(2026, 10, 9))).toBe("Lunes")
    expect(formatDayHeading(new Date(2026, 10, 5))).toBe("5 nov")
    expect(formatDayHeading(new Date(2026, 10, 14))).toBe("14 nov")
    expect(formatDayHeading(new Date(2026, 10, 12), { today: "Avui", yesterday: "Ahir" })).toBe("Avui")
  })
  it("en mitad de una frase no abre con mayúscula, salvo donde el idioma la lleva", () => {
    const days = [new Date(2026, 10, 12), new Date(2026, 10, 11), new Date(2026, 10, 9), new Date(2026, 10, 5)]
    expect(days.map((d) => formatDayHeading(d, { inline: true }))).toEqual(["hoy", "ayer", "lunes", "5 nov"])
    setLocale("en-US")
    expect(formatDayHeading(days[2], { inline: true, today: "today", yesterday: "yesterday" })).toBe("Monday")
  })
})

describe("formatFileSize", () => {
  it("lo que ocupa un archivo, en la unidad que toca y con el número en el idioma", () => {
    expect(formatFileSize(0)).toBe("0 B")
    expect(formatFileSize(2048)).toBe("2 KB")
    expect(formatFileSize(1_258_291)).toBe("1,2 MB")
    expect(formatFileSize(10 * 1024 ** 2)).toBe("10 MB")
    setLocale("en-US")
    expect(formatFileSize(1_258_291)).toBe("1.2 MB")
  })
})
