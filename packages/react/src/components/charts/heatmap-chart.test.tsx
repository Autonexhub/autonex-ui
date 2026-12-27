import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { drawnText, useCharts } from "../../test/charts"
import { HeatmapChart } from "./heatmap-chart"

useCharts()

describe("HeatmapChart", () => {
  const chart = <HeatmapChart label="Actividad por día y hora" columns={["9 h", "10 h"]} rows={["Lun", "Mar"]} values={[[3, 12], [0, 1500]]} />
  it("lleva sus datos en una tabla y la escala debajo", () => {
    const { container } = render(chart)
    const rows = within(screen.getByRole("table", { name: "Actividad por día y hora" })).getAllByRole("row")
    expect(rows.map((r) => [...r.children].map((c) => c.textContent))).toEqual([
      ["", "9 h", "10 h"],
      ["Lun", "3", "12"],
      ["Mar", "0", "1.500"],
    ])
    expect(container.textContent).toContain("MenosMás")
  })
  it("las flechas van por horas a los lados y por días arriba y abajo", async () => {
    const { container } = render(chart)
    await drawnText(container)
    const tip = () => container.querySelector("[data-row]")?.parentElement?.textContent
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" })
    await waitFor(() => expect(tip()).toBe("Lun, 9 h3"))
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" })
    await waitFor(() => expect(tip()).toBe("Lun, 10 h12"))
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowDown" })
    await waitFor(() => expect(tip()).toBe("Mar, 10 h1.500"))
  })
})
