import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { subDays } from "date-fns"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { DateRangeFilter } from "./date-range-filter"

// Un día fijo: el 30, «Este mes» y «Últimos 30 días» son las mismas fechas.
beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 5, 15, 12), toFake: ["Date"] }))
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const checked = () => {
  fireEvent.click(screen.getAllByRole("button")[0])
  return [...document.querySelectorAll('[aria-checked="true"]')].map((o) => o.textContent)
}

describe("DateRangeFilter: lo elegido sale marcado al abrir", () => {
  it("el rango rápido que coincide con las fechas, lo haya puesto quien lo haya puesto", () => {
    render(<DateRangeFilter />)
    expect(checked()).toEqual(["Este mes"])
  })
  it("un rango controlado que coincide con uno rápido", () => {
    render(<DateRangeFilter date={{ from: subDays(new Date(), 29), to: new Date() }} />)
    expect(checked()).toEqual(["Últimos 30 días"])
  })
  it("el resto es «Personalizado», y enseña su calendario", () => {
    render(<DateRangeFilter date={{ from: new Date(2020, 1, 3), to: new Date(2020, 1, 9) }} />)
    expect(checked()).toEqual(["Personalizado"])
    expect(screen.getByText("febrero 2020")).toBeTruthy()
  })
  it("sin fechas, nada", () => {
    render(<DateRangeFilter date={{ from: undefined }} />)
    expect(checked()).toEqual([])
  })
})
