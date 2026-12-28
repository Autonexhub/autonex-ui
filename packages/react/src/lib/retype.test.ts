import { afterEach, describe, expect, it } from "vitest"
import { setLocale } from "./locale"
import { retype } from "./retype"

afterEach(() => setLocale("es"))

/** Pone `text` en un campo («|» es el cursor), como si se acabara de escribir encima de `before`, y dice cómo queda. */
function type(before: string, text: string, separators?: string) {
  const input = document.createElement("input")
  input.value = text.replace("|", "")
  input.setSelectionRange(text.indexOf("|"), text.indexOf("|"))
  const next = retype(before, input, separators)
  expect(input.value).toBe(next)
  const at = input.selectionStart ?? 0
  return `${next.slice(0, at)}|${next.slice(at)}`
}

describe("un número mientras se escribe", () => {
  it.each([
    ["al añadir una cifra", "350", "3500|", "3.500|"],
    ["y otra", "3.500", "3.5000|", "35.000|"],
    ["al quitar la última", "350.000", "350.00|", "35.000|"],
    ["hasta quedarse sin miles", "1.250", "1.25|", "125|"],
    ["en medio", "350.000", "357|.000", "357|.000"],
    ["una cifra delante", "350.000", "7|350.000", "7|.350.000"],
    ["una cifra más en el primer grupo", "350.000", "3507|.000", "3.507|.000"],
    ["con decimales", "1.250,50", "1.25|,50", "125|,50"],
    ["sin nada", "1", "|", "|"],
    ["pegando otro número", "1.250", "1250000,5|", "1.250.000,5|"],
    ["uno que ya viene con sus puntos", "", "1.250.000|", "1.250.000|"],
  ])("los puntos de los miles se recolocan %s", (_, before, typed, expected) => expect(type(before, typed)).toBe(expected))

  it("quitar el punto no hace nada, y el cursor lo salta para poder seguir quitando", () => {
    expect(type("350.000", "350|000")).toBe("350|.000")
  })

  it("un punto escrito a mano se deja: pueden ser los decimales o los miles", () => {
    expect(type("48", "48.|")).toBe("48.|")
    expect(type("48.", "48.5|")).toBe("48.5|")
    expect(type("48.50", "48.500|")).toBe("48.500|")
  })

  it("si ya lleva los de los miles, el que se escribe es el de los decimales", () => {
    expect(type("1.250", "1.250.|")).toBe("1.250,|")
    expect(type("1.250,", "1.250,5|")).toBe("1.250,5|")
  })

  it("un cero delante no se cuenta como un grupo: «0.350» serían 35 céntimos", () => {
    expect(type("035", "0350|")).toBe("0350|")
    expect(type("1.050", "|.050")).toBe("|050")
  })

  it("con los separadores del idioma, o con los que se le digan", () => {
    setLocale("en")
    expect(type("350,000", "350,00|")).toBe("35,000|")
    expect(type("350.000", "350.00|", ".,")).toBe("35.000|")
  })
})
