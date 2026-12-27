import { describe, expect, it } from "vitest"
import { render, screen } from "@testing-library/react"
import { Sparkline } from "./sparkline"

const lines = (el: HTMLElement) => [...el.querySelectorAll("path")].map((p) => p.getAttribute("d"))

describe("Sparkline", () => {
  it("cada día sin datos corta la línea, y un día suelto queda como un punto", () => {
    const { container } = render(<Sparkline values={[0, 1, null, 0, null, 1, 0]} width={66} height={26} ariaLabel="Tendencia" />)
    expect(lines(container)).toEqual(["M3,23L13,3h0", "M33,23h0", "M53,3L63,23h0"])
    expect(screen.getByRole("img", { name: "Tendencia" })).toBeTruthy()
  })
  it("si todos los días valen igual, va por el medio", () => {
    const { container } = render(<Sparkline values={[5, 5]} width={66} height={26} />)
    expect(lines(container)).toEqual(["M3,13L63,13h0"])
  })
  it("sin ningún dato no dibuja nada", () => {
    const { container } = render(<Sparkline values={[null, null]} />)
    expect(container.querySelectorAll("path, circle")).toHaveLength(0)
  })
})
