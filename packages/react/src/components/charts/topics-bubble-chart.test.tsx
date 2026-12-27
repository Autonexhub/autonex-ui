import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { TopicsBubbleChart } from "./topics-bubble-chart"

const data = [
  { name: "Citas", count: 1500 },
  { name: "Precios", count: 650 },
  { name: "Reprogramación", count: 60 },
]
/** Los nombres que se leen dentro de las burbujas. */
const names = () => [...document.querySelectorAll("svg foreignObject span:first-child")].map((el) => el.textContent)

let resized: () => void
const width = (px: number) => vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(px)

describe("TopicsBubbleChart", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", class {
      constructor(cb: () => void) { resized = cb }
      observe() {}
      unobserve() {}
      disconnect() {}
    })
  })
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it("aparece en cuanto su hueco tiene ancho, aunque al montar estuviera oculto", () => {
    width(0)
    render(<TopicsBubbleChart data={data} />)
    expect(names()).toEqual([])
    width(400)
    act(() => resized())
    expect(names()).toContain("Citas")
  })
  it("un nombre que no cabe en su burbuja no se escribe hasta que se acerca", () => {
    width(400)
    render(<TopicsBubbleChart zoomable data={data} />)
    expect(names()).toEqual(["Citas", "Precios"])
    for (let i = 0; i < 6; i++) fireEvent.click(screen.getByRole("button", { name: "Acercar" }))
    expect(names()).toEqual(["Citas", "Precios", "Reprogramación"])
  })
  it("ningún nombre baja de 12 px", () => {
    width(320)
    const topics = [120, 95, 85, 70, 60, 50, 40, 35, 25, 20, 12].map((count, i) => ({ name: `Tema ${i}`, count }))
    render(<TopicsBubbleChart data={topics} />)
    const sizes = [...document.querySelectorAll<HTMLElement>("svg foreignObject > div")].map((el) => parseFloat(el.style.fontSize))
    expect(sizes.length).toBeGreaterThan(3)
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12)
  })
  it("todos los temas están en una tabla, para quien no ve el dibujo", () => {
    width(400)
    render(<TopicsBubbleChart data={data} />)
    expect(screen.getAllByRole("row").map((r) => [...r.children].map((c) => c.textContent))).toEqual([
      ["", "Conversaciones"],
      ["Citas", "1.500"],
      ["Precios", "650"],
      ["Reprogramación", "60"],
    ])
  })
})
