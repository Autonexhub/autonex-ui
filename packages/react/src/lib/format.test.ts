import { afterEach, describe, expect, it } from "vitest"
import { formatDate, formatDateRange, formatDay, formatDuration, formatFileSize, formatMoney, formatMoneyCents, formatNumber, formatPercent } from "./format"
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
