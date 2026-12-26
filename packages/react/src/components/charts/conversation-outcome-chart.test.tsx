import { describe, expect, it } from "vitest"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { drawnText, useCharts } from "../../test/charts"
import { ConversationOutcomeChart } from "./conversation-outcome-chart"

useCharts()

describe("ConversationOutcomeChart", () => {
  const data = [
    { label: "Consulta", count: 70 },
    { label: "Reserva", count: 95 },
  ]
  it("de más a menos, y en el globo qué parte es y qué quiere decir", async () => {
    const { container } = render(<ConversationOutcomeChart data={data} total={250} getDescription={(l) => (l === "Reserva" ? "El agente ha hecho la reserva." : undefined)} />)
    expect(within(screen.getByRole("table")).getAllByRole("rowheader").map((c) => c.textContent)).toEqual(["Reserva", "Consulta"])
    await drawnText(container)
    fireEvent.keyDown(screen.getByRole("img"), { key: "ArrowRight" })
    const tip = () => container.querySelector("[data-row]")?.parentElement?.textContent?.replace(/\u00a0/g, " ")
    await waitFor(() => expect(tip()).toBe("ReservaConversaciones95 (38 %)El agente ha hecho la reserva."))
  })
  it("sin datos lo dice", () => {
    render(<ConversationOutcomeChart data={[]} total={0} />)
    expect(screen.getByText("Sin datos")).toBeTruthy()
  })
})
