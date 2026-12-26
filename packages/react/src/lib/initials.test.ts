import { describe, expect, it } from "vitest"
import { initialsFromName } from "./initials"

describe("initialsFromName", () => {
  it.each([
    ["Lucía Martín Soler", "LM"],
    ["Eurofitness", "E"],
    ["Joyas y Sangría", "JS"],
    ["ana lópez", "AL"],
    ["  ", "?"],
    [null, "?"],
  ])("%s → %s", (name, initials) => {
    expect(initialsFromName(name)).toBe(initials)
  })
})
