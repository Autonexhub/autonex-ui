import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { useCharts } from "../../test/charts"
import { DonutChart } from "./donut-chart"

useCharts()

describe("DonutChart", () => {
  const data = [
    { label: "Español", value: 340 },
    { label: "Catalán", value: 105 },
    { label: "Francés", value: 2 },
  ]
  it("dice al lado qué parte es cada uno, sin dejar en cero lo que hay", () => {
    render(<DonutChart label="Reparto por idioma" data={data} />)
    expect(screen.getAllByRole("listitem").map((i) => i.textContent?.replace(/\u00a0/g, " "))).toEqual(["Español, 76 %", "Catalán, 23 %", "Francés, 0,4 %"])
  })
  it("con las flechas se lee la cifra de cada parte", async () => {
    const { container } = render(<DonutChart label="Reparto por idioma" data={data} />)
    await waitFor(() => expect(container.querySelector("svg path")).toBeTruthy())
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" })
    await waitFor(() => expect(container.querySelector("[data-row]")?.textContent).toBe("Español340"))
  })
})
