import { describe, expect, it } from "vitest"
import { formatNumber, formatPercent } from "./number"

const plain = (s: string) => s.replace(/\u00a0/g, " ")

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

describe("formatPercent", () => {
  it("parte y total → «24 %»; sin total, 0", () => {
    expect(plain(formatPercent(120, 500))).toBe("24 %")
    expect(plain(formatPercent(1, 3, 1))).toBe("33,3 %")
    expect(plain(formatPercent(4, 0))).toBe("0 %")
  })
})
