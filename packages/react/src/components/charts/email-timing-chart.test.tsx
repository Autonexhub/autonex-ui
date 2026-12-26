import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { useCharts } from "../../test/charts"
import { EmailTimingChart } from "./email-timing-chart"

useCharts()

describe("EmailTimingChart", () => {
  const data = [
    { time: "09:00", sent: 12, failed: 0 },
    { time: "10:00", sent: 9, failed: 2 },
  ]
  it("resume el periodo y deja cambiarlo", () => {
    const onPeriodChange = vi.fn()
    render(<EmailTimingChart data={data} period="24h" onPeriodChange={onPeriodChange} />)
    expect(screen.getByText("Últimas 24 horas, 21 enviados, 2 fallidos")).toBeTruthy()
    fireEvent.mouseDown(screen.getByRole("tab", { name: "30 días" }))
    expect(onPeriodChange).toHaveBeenCalledWith("30d")
  })
  it("sin fallos, su línea no sale", () => {
    render(<EmailTimingChart data={data.map((d) => ({ ...d, failed: 0 }))} period="24h" onPeriodChange={() => {}} />)
    expect(within(screen.getByRole("table")).getAllByRole("columnheader").map((c) => c.textContent)).toEqual(["Enviados"])
  })
})
