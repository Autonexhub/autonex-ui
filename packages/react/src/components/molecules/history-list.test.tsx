import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { InvoiceTimeline } from "../extras/billing"
import { HistoryList, type HistoryEvent } from "./history-list"

const EVENTS: HistoryEvent[] = [
  { id: 3, label: "Pasa de «Nueva» a «En curso»", at: "2026-11-10T15:13:00Z", actor: { name: "Javier Herrera" }, icon: <svg data-testid="estado" />, reason: "La clienta ya ha contestado." },
  { id: 2, label: "Asignada a Marta Vidal", at: "2026-11-10T09:05:00Z", actor: null },
  { id: 1, label: "Creada desde la conversación", at: "2026-11-09T23:30:00Z" },
  { id: 0, label: "Llamada perdida", at: "2026-11-02T08:00:00Z", actor: { name: " " } },
]

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] })
  vi.setSystemTime(new Date("2026-11-10T18:00:00Z"))
})
afterEach(() => vi.useRealTimers())

const lines = (el: HTMLElement) => within(el).getAllByRole("listitem").map((li) => [...li.querySelectorAll("[data-slot^=item-title],[data-slot=item-description]")].map((n) => n.textContent))

describe("HistoryList", () => {
  it("por días, con la hora de Madrid, quién lo hizo y el motivo debajo", () => {
    render(<HistoryList events={EVENTS} />)
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Hoy", "2 nov"])
    // Las 23:30 de Londres ya son las 00:30 de hoy en Madrid.
    expect(lines(screen.getByRole("list", { name: "Hoy" }))).toEqual([
      ["Pasa de «Nueva» a «En curso»", "16:13, por Javier Herrera", "La clienta ya ha contestado."],
      ["Asignada a Marta Vidal", "10:05, automático"],
      ["Creada desde la conversación", "00:30"],
    ])
    expect(lines(screen.getByRole("list", { name: "2 nov" }))).toEqual([["Llamada perdida", "09:00, por un usuario"]])
  })

  it("cada una lleva su icono, que no se lee; sin icono, un punto", () => {
    render(<HistoryList events={EVENTS} />)
    const media = [...document.querySelectorAll("[data-slot=item-media]")]
    expect(media.every((m) => m.getAttribute("aria-hidden") === "true")).toBe(true)
    expect(media[0].contains(screen.getByTestId("estado"))).toBe(true)
    expect(media[1].querySelector("svg")).toBeNull()
    expect(media[1].childElementCount).toBe(1)
  })

  it("sin nada, lo dice", () => {
    render(<HistoryList events={[]} />)
    expect(screen.getByText("Todavía no hay cambios.")).toBeTruthy()
    expect(screen.queryByRole("list")).toBeNull()
  })

  it("los textos se cambian con `labels`", () => {
    render(<HistoryList events={EVENTS.slice(0, 2)} labels={{ today: "Avui", eventBy: (time, actor) => `${time}, per ${actor}`, eventAuto: (time) => `${time}, automàtic` }} />)
    expect(lines(screen.getByRole("list", { name: "Avui" })).map((l) => l[1])).toEqual(["16:13, per Javier Herrera", "10:05, automàtic"])
  })
})

describe("InvoiceTimeline", () => {
  it("es el mismo historial con los movimientos al revés, como llegan de la API", () => {
    const { rerender } = render(<InvoiceTimeline events={[{ id: 1, label: "Emitida", at: "2026-11-10T08:00:00Z", actor: null }, { id: 2, label: "Cobrada", at: "2026-11-10T09:00:00Z", actor: { id: 7, name: "Ana Gil" } }]} />)
    expect(lines(screen.getByRole("list"))).toEqual([["Cobrada", "10:00, por Ana Gil"], ["Emitida", "09:00, automático"]])
    rerender(<InvoiceTimeline events={[]} />)
    expect(screen.getByText("Todavía no hay movimientos.")).toBeTruthy()
  })
})
