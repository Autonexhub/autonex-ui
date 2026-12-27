import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { useCharts } from "../../test/charts"
import { HourlyChart } from "./hourly-chart"

useCharts()

const table = () => within(screen.getByRole("table")).getAllByRole("row").map((r) => [...r.children].map((c) => c.textContent))

describe("HourlyChart", () => {
  it("una línea por canal, solo de los que tienen actividad", () => {
    render(<HourlyChart data={[{ hour: 9, voice: 4, web: 0, whatsapp: 2 }, { hour: 10, voice: 7, web: 0, whatsapp: 0 }]} />)
    expect(table()).toEqual([
      ["", "Teléfono", "WhatsApp"],
      ["9 h", "4", "2"],
      ["10 h", "7", "0"],
    ])
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Teléfono", "WhatsApp"])
  })
  it("sin actividad lo dice, también si la API no manda nada", () => {
    const { rerender } = render(<HourlyChart data={[{ hour: 9, voice: 0 }]} />)
    expect(screen.getByText("Sin actividad")).toBeTruthy()
    rerender(<HourlyChart data={undefined as never} />)
    expect(screen.getByText("Sin actividad")).toBeTruthy()
  })
})
