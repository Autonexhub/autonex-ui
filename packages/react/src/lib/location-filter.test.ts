import { describe, expect, it } from "vitest"
import { countLocationFilter, parseLocationFilter, sanitizeLocationFilter } from "./location-filter"

const locations = [{ id: 1, name: "Serrano" }, { id: 2, name: "Retiro" }]

describe("el filtro de centro en la dirección de la página", () => {
  it("de lo que va en la dirección a lo marcado", () => {
    expect(parseLocationFilter("all")).toEqual([])
    expect(parseLocationFilter(null)).toEqual([])
    expect(parseLocationFilter("2, none,2")).toEqual(["2", "none"])
    expect(countLocationFilter("2,none")).toBe(2)
  })
  it("solo deja lo que se puede pedir, en el orden de la lista", () => {
    expect(sanitizeLocationFilter("none,2,9,1", locations)).toBe("1,2,none")
    expect(sanitizeLocationFilter("9", locations)).toBe("all")
  })
})
