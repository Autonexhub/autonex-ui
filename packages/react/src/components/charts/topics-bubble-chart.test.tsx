import { afterEach, describe, expect, it, vi } from "vitest"
import { act, render, screen } from "@testing-library/react"
import { TopicsBubbleChart } from "./topics-bubble-chart"

const data = [
  { name: "Citas", count: 150, percentage: 35, color: "" },
  { name: "Horarios", count: 80, percentage: 19, color: "" },
  { name: "Precios", count: 65, percentage: 15, color: "" },
  { name: "Ubicación", count: 45, percentage: 10, color: "" },
]

describe("TopicsBubbleChart", () => {
  afterEach(() => vi.restoreAllMocks())

  it("aparece en cuanto su hueco tiene ancho, aunque al montar estuviera oculto", () => {
    let resized: () => void = () => {}
    vi.stubGlobal("ResizeObserver", class {
      constructor(cb: () => void) { resized = cb }
      observe() {}
      unobserve() {}
      disconnect() {}
    })
    const width = vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(0)
    render(<TopicsBubbleChart data={data} />)
    expect(screen.queryByText("Citas")).toBeNull()

    width.mockReturnValue(400)
    act(() => resized())
    expect(screen.getByText("Citas")).toBeTruthy()
    vi.unstubAllGlobals()
  })
})
