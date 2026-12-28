import { describe, expect, it } from "vitest"
import { lineDiff, wordDiff } from "./text-diff"

const BLOCK = ["Se puede hacer en la web o en recepción.", "Enlace: https://ejemplo.com/altas", "Pulsera de acceso: 9,50 €. Se paga una vez.", "Primer mes: parte proporcional.", "Valoración inicial con técnico.", "Menores: autorización de un tutor."].join("\n")

describe("wordDiff", () => {
  it("marca solo las palabras que cambian, y todas juntas dan los dos textos", () => {
    const segments = wordDiff("Pulsera de acceso: 9,50 €.", "Pulsera de acceso: 9,99 €.")
    expect(segments).toEqual([{ kind: "same", text: "Pulsera de acceso: " }, { kind: "del", text: "9,50" }, { kind: "add", text: "9,99" }, { kind: "same", text: " €." }])
  })

  it("lo que cambia va junto: primero lo quitado y luego lo nuevo", () => {
    expect(wordDiff("abierto de lunes a viernes", "abierto todos los días")).toEqual([
      { kind: "same", text: "abierto " },
      { kind: "del", text: "de lunes a viernes" },
      { kind: "add", text: "todos los días" },
    ])
  })
})

describe("lineDiff", () => {
  it("un texto de miles de palabras no se atasca", () => {
    const text = Array.from({ length: 6000 }, (_, i) => `palabra${i}`).join(" ")
    const start = performance.now()
    lineDiff(text, text.replace("palabra10 ", "otra ").replace("palabra5990 ", "otra "))
    expect(performance.now() - start).toBeLessThan(3000)
  })

  it("un precio en un texto largo: la línea que cambia, una a cada lado y lo demás plegado, si es más de una", () => {
    const rows = lineDiff(BLOCK, BLOCK.replace("9,50 €", "9,99 €"))
    expect(rows.map((r) => r.kind)).toEqual(["same", "same", "change", "same", "fold"])
    expect(rows.at(-1)).toMatchObject({ lines: ["Valoración inicial con técnico.", "Menores: autorización de un tutor."] })
  })

  it("líneas quitadas y nuevas", () => {
    expect(lineDiff("a\nb\nc", "a\nc\nd")).toEqual([
      { kind: "same", text: "a" },
      { kind: "del", text: "b" },
      { kind: "same", text: "c" },
      { kind: "add", text: "d" },
    ])
  })

  it("dos textos iguales: todo plegado", () => {
    expect(lineDiff("x\ny", "x\ny")).toEqual([{ kind: "fold", lines: ["x", "y"] }])
  })
})
