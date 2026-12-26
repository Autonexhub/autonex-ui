import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { Progress } from "./components/ui/progress"
import { Slider } from "./components/ui/slider"

// Los originales no se prueban aquí: solo lo que les cambiamos (SHADCN.md).
describe("para el lector de pantalla", () => {
  it("Progress dice por dónde va", () => {
    render(<Progress aria-label="Subiendo contactos" value={66} />)
    expect(screen.getByRole("progressbar", { name: "Subiendo contactos" }).getAttribute("aria-valuenow")).toBe("66")
  })

  it("Slider dice qué se ajusta y, con dos puntos, cuál es cada uno", () => {
    const names = () => screen.getAllByRole("slider").map((thumb) => thumb.getAttribute("aria-label"))
    const { rerender } = render(<Slider aria-label="Volumen" value={[50]} />)
    expect(names()).toEqual(["Volumen"])
    rerender(<Slider aria-label="Duración" value={[2, 15]} />)
    expect(names()).toEqual(["Duración, mínimo", "Duración, máximo"])
    rerender(<Slider value={[2, 15]} />)
    expect(names()).toEqual(["mínimo", "máximo"])
  })
})
