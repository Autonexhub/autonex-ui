import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ChartEmpty } from "./chart-empty"
import { SeriesLegend } from "./legend"

describe("ChartEmpty", () => {
  it("ocupa lo que la gráfica, y dice qué hacer si se le da", () => {
    const { container, rerender } = render(<ChartEmpty title="Sin datos en este periodo" height={200} />)
    expect((container.firstChild as HTMLElement).style.minHeight).toBe("200px")
    expect(container.querySelector('[data-slot="empty-description"]')).toBeNull()
    rerender(<ChartEmpty title="Sin datos en este periodo" description="Amplía las fechas para ver la gráfica." />)
    expect(screen.getByText("Amplía las fechas para ver la gráfica.")).toBeTruthy()
  })
})

describe("SeriesLegend", () => {
  it("la serie apagada se tacha y no pierde contraste: solo se atenúa su punto", () => {
    const onHiddenChange = vi.fn()
    const items = [
      { key: "a", label: "Cobros", color: "red" },
      { key: "b", label: "Pagos", color: "blue" },
    ]
    render(<SeriesLegend items={items} hidden={["b"]} onHiddenChange={onHiddenChange} />)
    const off = screen.getByRole("button", { name: "Pagos", pressed: false })
    expect(off.className).toContain("aria-[pressed=false]:line-through")
    expect(off.className).not.toContain("opacity")
    // La única que queda encendida no se puede apagar, y lo dice.
    const last = screen.getByRole("button", { name: "Cobros", pressed: true })
    expect(last.getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(last)
    expect(onHiddenChange).not.toHaveBeenCalled()
    expect(off.getAttribute("aria-disabled")).toBeNull()
    fireEvent.click(off)
    expect(onHiddenChange).toHaveBeenCalledWith([])
  })
})
