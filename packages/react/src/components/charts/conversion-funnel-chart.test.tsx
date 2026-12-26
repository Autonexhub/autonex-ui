import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { drawnText, useCharts } from "../../test/charts"
import { ConversionFunnelChart } from "./conversion-funnel-chart"

useCharts()

const data = [
  { step: "Conversaciones", count: 500 },
  { step: "Con interacción", count: 380 },
  { step: "Reservas", count: 95 },
]
const text = (el: Element) => el.textContent?.replace(/\u00a0/g, " ")

describe("ConversionFunnelChart", () => {
  it("escribe cada paso, cuántos se quedan entre uno y otro y cuántos llegan", async () => {
    const { container } = render(<ConversionFunnelChart data={data} />)
    expect((await drawnText(container)).join(" ")).toMatch(/Conversaciones\s+500.*Con interacción\s+380.*Reservas\s+95/)
    expect(text(container)).toContain("120 se quedan aquí (24 %)")
    expect(text(container)).toContain("285 se quedan aquí (75 %)")
    expect(text(container)).toContain("De 500 llegan al final 95 (19 %)")
  })
  it("los pasos están también en una tabla, para quien no ve el dibujo", () => {
    render(<ConversionFunnelChart data={data} />)
    expect(screen.getAllByRole("row").map((r) => [...r.children].map(text))).toEqual([
      ["", "Cantidad", "Del total"],
      ["Conversaciones", "500", "100 %"],
      ["Con interacción", "380", "76 %"],
      ["Reservas", "95", "19 %"],
    ])
  })
  it("si se sabe por qué se quedan, se abre", () => {
    render(<ConversionFunnelChart data={data} dropoffs={{ total_to_interaction: { "Sin respuesta": 50, "Colgó antes de hablar": 70 } }} />)
    expect(screen.getAllByRole("button")).toHaveLength(1)
    fireEvent.click(screen.getByRole("button", { name: /120 se quedan aquí/ }))
    const popover = screen.getByRole("dialog")
    expect(text(popover)).toBe("Por qué se quedan aquíColgó antes de hablar70 (58 %)Sin respuesta50 (42 %)")
  })
})
