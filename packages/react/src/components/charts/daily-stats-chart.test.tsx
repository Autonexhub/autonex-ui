import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { useCharts } from "../../test/charts"
import { DailyStatsChart, type DailyStatsData } from "./daily-stats-chart"

useCharts()

const data: DailyStatsData = {
  daily: [
    { date: "2026-09-01", calls: 20, cost: 8.35, bookings: 3 },
    { date: "2026-09-02", calls: 27, cost: 11.35, bookings: 0 },
  ],
  totals: { total_cost: 154.2, cost_per_conversation: 0.42, cost_per_booking: 3.1, avg_calls_per_day: 31, avg_duration_seconds: 142, cost_per_minute: 0.15, total_bookings: 41, avg_bookings_per_day: 3 },
}
const tables = () => screen.getAllByRole("table").map((t) => within(t).getAllByRole("row").map((r) => [...r.children].map((c) => c.textContent?.replace(/\u00a0/g, " "))))

describe("DailyStatsChart", () => {
  it("el dinero va en su propia gráfica, no en un segundo eje", () => {
    render(<DailyStatsChart data={data} />)
    expect(tables()).toEqual([
      [["", "Llamadas", "Reservas"], ["1 sept", "20", "3"], ["2 sept", "27", "0"]],
      [["", "Coste"], ["1 sept", "8,35 €"], ["2 sept", "11,35 €"]],
    ])
    expect(screen.getByText("2 min 22 s")).toBeTruthy()
  })
  it("sin reservas no aparecen, ni en las cifras ni en la gráfica", () => {
    render(<DailyStatsChart data={{ ...data, totals: { ...data.totals, total_bookings: 0, cost_per_booking: null } }} />)
    expect(tables()[0][0]).toEqual(["", "Llamadas"])
    expect(screen.queryByText(/reserva/i)).toBeNull()
  })
})
