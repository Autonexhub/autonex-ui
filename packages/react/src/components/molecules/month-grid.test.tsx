import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { useState } from "react"
import { MonthGrid } from "./month-grid"

const DECEMBER = new Date(2026, 11, 1)
const day = (name: string) => screen.getByRole<HTMLButtonElement>("button", { name: new RegExp(`^${name}`) })

describe("MonthGrid", () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 11, 28, 9), toFake: ["Date"] }))
  afterEach(() => void vi.useRealTimers())

  it("seis semanas de lunes a domingo, con el nombre entero de cada día y lo que lleva", () => {
    render(<MonthGrid month={DECEMBER} onSelect={vi.fn()} renderDay={(key) => key === "2026-12-03" && "2 clases"} />)
    expect(screen.getByRole("grid", { name: "Diciembre de 2026" })).toBeTruthy()
    expect(screen.getAllByRole("columnheader").map((e) => e.textContent)).toEqual(["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"])
    const rows = screen.getAllByRole("row").slice(1)
    expect(rows).toHaveLength(6)
    // El 1 de diciembre de 2026 es martes: la primera semana empieza el 30 de noviembre.
    expect(within(rows[0]).getAllByRole("button").map((b) => b.querySelector("[aria-hidden]")!.textContent)).toEqual(["30", "1", "2", "3", "4", "5", "6"])
    expect(day("jueves, 3 de diciembre").textContent).toContain("2 clases")
    expect(day("lunes, 28 de diciembre").getAttribute("aria-current")).toBe("date")
  })

  it("se pulsa un día y queda marcado", () => {
    function Month() {
      const [selected, setSelected] = useState<string | null>(null)
      return <MonthGrid month={DECEMBER} selected={selected} onSelect={setSelected} renderDay={() => null} />
    }
    render(<Month />)
    expect(screen.queryByRole("gridcell", { selected: true })).toBeNull()
    fireEvent.click(day("miércoles, 9 de diciembre"))
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toContain("9 de diciembre")
  })

  it("con el tabulador se entra una vez, y dentro se va con las flechas", () => {
    render(<MonthGrid month={DECEMBER} onSelect={vi.fn()} renderDay={() => null} />)
    const stops = () => screen.getAllByRole<HTMLButtonElement>("button").filter((b) => b.tabIndex === 0)
    expect(stops()).toEqual([day("lunes, 28 de diciembre")])
    day("lunes, 28 de diciembre").focus()
    fireEvent.keyDown(document.activeElement!, { key: "ArrowUp" })
    expect(document.activeElement).toBe(day("lunes, 21 de diciembre"))
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" })
    expect(document.activeElement).toBe(day("domingo, 20 de diciembre"))
    expect(stops()).toEqual([day("domingo, 20 de diciembre")])
  })

  it("mientras carga, una silueta en cada día del mes", () => {
    render(<MonthGrid month={DECEMBER} loading onSelect={vi.fn()} renderDay={() => "2 clases"} />)
    expect(screen.getByRole("grid").getAttribute("aria-busy")).toBe("true")
    expect(screen.queryByText("2 clases")).toBeNull()
    expect(document.querySelectorAll("[data-slot=skeleton]")).toHaveLength(31)
  })
})
