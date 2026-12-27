import { describe, expect, it } from "vitest"
import { toRgb, withRealColors } from "./theme"

describe("toRgb", () => {
  it("pasa a rgb lo que el navegador calcula de un color del tema", () => {
    expect(toRgb("color(srgb 1 0.5 0)")).toBe("rgb(255,128,0)")
    expect(toRgb("color(srgb 0.811765 0.501961 0.341176 / 0.18)")).toBe("rgba(207,128,87,0.18)")
    expect(toRgb("rgb(12, 34, 56)")).toBe("rgb(12, 34, 56)")
  })
  it("recorta lo que se sale de la pantalla", () => {
    expect(toRgb("color(srgb 1.2 -0.1 0.5)")).toBe("rgb(255,0,128)")
  })
  it("no inventa nada si no sabe leerlo", () => {
    expect(toRgb("")).toBeNull()
    expect(toRgb("oklch(0.7 0.1 50)")).toBeNull()
  })
})

describe("withRealColors", () => {
  const read = (color: string) => `[${color}]`
  it("cambia los colores del tema estén donde estén y deja lo demás igual", () => {
    const format = () => "x"
    const option = {
      color: ["var(--chart-1)", "#fff"],
      series: [{ type: "line", data: [1, null, 3], areaStyle: { color: { colorStops: [{ offset: 0, color: "color-mix(in srgb, var(--chart-1) 18%, transparent)" }] } } }],
      tooltip: { formatter: format },
    }
    expect(withRealColors(option, read)).toEqual({
      color: ["[var(--chart-1)]", "#fff"],
      series: [{ type: "line", data: [1, null, 3], areaStyle: { color: { colorStops: [{ offset: 0, color: "[color-mix(in srgb, var(--chart-1) 18%, transparent)]" }] } } }],
      tooltip: { formatter: format },
    })
  })
  it("no toca un texto que hable de un color", () => {
    expect(withRealColors({ name: "Usa var(--chart-1) en la gráfica" }, read)).toEqual({ name: "Usa var(--chart-1) en la gráfica" })
  })
})
