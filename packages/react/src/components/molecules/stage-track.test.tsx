import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { TooltipProvider } from "../ui/tooltip"
import { StageTrack, type StageTrackProps } from "./stage-track"

afterEach(cleanup)

const day = (d: number) => new Date(new Date().getFullYear(), 11, d)
const STAGES = [
  { id: "nueva", name: "Nueva", date: day(2) },
  { id: "revision", name: "Revisión", date: day(5) },
  { id: "entrevista", name: "Entrevista", date: day(12) },
  { id: "prueba", name: "Prueba técnica", date: day(9) },
  { id: "oferta", name: "Oferta" },
]
const show = (props: Partial<StageTrackProps> = {}) =>
  render(
    <TooltipProvider>
      <StageTrack stages={STAGES} current="entrevista" {...props} />
    </TooltipProvider>,
  )
const steps = () => within(screen.getByRole("list", { name: "Etapas" })).getAllByRole("listitem")

describe("StageTrack", () => {
  it("las hechas y la actual llevan su fecha. Las que faltan no, aunque ya se pasara por ellas", () => {
    show()
    expect(steps().map((step) => step.querySelector("time")?.textContent)).toEqual(["2 dic", "5 dic", "12 dic", undefined, undefined])
  })

  it("la actual dice su nombre y es el paso en el que está", () => {
    show()
    const [now, ...more] = steps().filter((step) => step.getAttribute("aria-current") === "step")
    expect(more).toEqual([])
    expect(within(now).getByText("Entrevista")).toBeTruthy()
  })

  it("el nombre de las demás, y si están hechas, se sabe al pasar por ellas con el teclado", async () => {
    show()
    expect(screen.queryByText("Prueba técnica")).toBeNull()
    fireEvent.focus(screen.getByRole("button", { name: "Prueba técnica, pendiente" }))
    expect((await screen.findByRole("tooltip")).textContent).toBe("Prueba técnica")
    expect(screen.getByRole("button", { name: "Revisión, hecha" })).toBeTruthy()
  })

  it("si se cerró antes de acabar, dice cómo y cuándo, y lo que faltaba ya no sale", () => {
    show({ closed: { name: "Descartada", date: day(14) } })
    expect(steps().map((step) => step.querySelector("time")?.textContent)).toEqual(["2 dic", "5 dic", "12 dic", "14 dic"])
    expect(within(steps()[3]).getByText("Descartada")).toBeTruthy()
    expect(screen.getByRole("button", { name: "Entrevista, hecha" })).toBeTruthy()
    expect(screen.queryByRole("button", { name: /Oferta/ })).toBeNull()
  })

  it("al llegar al final, la última también está hecha", () => {
    const { container } = show({ current: "oferta", done: true })
    expect(container.querySelectorAll("[data-state=done]")).toHaveLength(5)
    expect(within(steps()[4]).getByText("Oferta")).toBeTruthy()
  })
})
