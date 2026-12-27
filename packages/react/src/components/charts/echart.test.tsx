import { describe, expect, it, vi } from "vitest"
import { act, render, screen, waitFor } from "@testing-library/react"
import { drawnText, sizeCharts, useCharts } from "../../test/charts"
import { EChart } from "./echart"

const option = { xAxis: { type: "category" as const, data: ["Lun", "Mar"] }, yAxis: { type: "value" as const }, series: [{ type: "bar" as const, data: [3, 5] }] }

useCharts()

describe("EChart", () => {
  it("pinta cualquier opción de ECharts, con su nombre para quien no la ve", async () => {
    const { container } = render(<EChart label="Llamadas por día" option={option} />)
    expect(await drawnText(container)).toEqual(expect.arrayContaining(["Lun", "Mar"]))
    expect(screen.getByRole("img", { name: "Llamadas por día" })).toBeTruthy()
  })

  it("la opción puede depender del ancho", async () => {
    const { container } = render(<EChart label="Llamadas" option={(width) => ({ ...option, xAxis: { type: "category", data: [`${width} px`, "Mar"] } })} />)
    expect(await drawnText(container)).toContain("640 px")
  })

  it("en una pestaña sin abrir espera a tener ancho", async () => {
    let resized: () => void = () => {}
    vi.stubGlobal("ResizeObserver", class {
      constructor(cb: () => void) { resized = cb }
      observe() {}
      unobserve() {}
      disconnect() {}
    })
    sizeCharts(0)
    const { container } = render(<EChart label="Llamadas" option={option} />)
    await waitFor(() => expect(screen.getByRole("img")).toBeTruthy())
    expect(container.querySelector("svg")).toBeNull()
    sizeCharts(640)
    act(() => resized())
    expect(await drawnText(container)).toContain("Lun")
    vi.unstubAllGlobals()
  })
})
