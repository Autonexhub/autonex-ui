import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { Badge } from "../ui/badge"
import { Table, TableCell, TableRow } from "../ui/table"
import { TableGroup } from "./table-card"

const group = (props: Partial<Parameters<typeof TableGroup>[0]> = {}) => (
  <Table>
    <TableGroup label={<Badge variant="secondary">Pendiente</Badge>} columns={3} open onToggle={() => {}} {...props}>
      <TableRow><TableCell colSpan={3}>INC-12</TableCell></TableRow>
    </TableGroup>
  </Table>
)

describe("TableGroup", () => {
  it("la primera fila da nombre a las demás, a lo ancho de la tabla", () => {
    render(group({ count: 1240 }))
    const head = screen.getByText("Pendiente").closest("th")!
    expect([head.getAttribute("scope"), head.getAttribute("colspan")]).toEqual(["rowgroup", "3"])
    expect(within(head).getByRole("button").textContent).toBe("Pendiente1.240")
    expect(screen.getByText("INC-12")).toBeTruthy()
  })

  it("al pulsar su nombre avisa, y plegado no enseña sus filas", () => {
    const onToggle = vi.fn()
    const { rerender } = render(group({ onToggle }))
    const toggle = screen.getByRole("button", { name: "Pendiente", expanded: true })
    fireEvent.click(toggle)
    expect(onToggle).toHaveBeenCalledTimes(1)
    rerender(group({ onToggle, open: false }))
    expect(screen.getByRole("button", { name: "Pendiente", expanded: false })).toBeTruthy()
    expect(screen.queryByText("INC-12")).toBeNull()
  })

  it("lo que va detrás queda fuera del botón, y sin cuenta no se dice ninguna", () => {
    render(group({ after: <button type="button">Nueva</button> }))
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["Pendiente", "Nueva"])
  })

  it("se puede envolver para soltar filas en él", () => {
    let node: HTMLElement | null = null
    render(group({ ref: (el: HTMLTableSectionElement | null) => { node = el ?? node }, "data-drop-target": "" } as never))
    expect(node!.tagName).toBe("TBODY")
    expect(node!.hasAttribute("data-drop-target")).toBe(true)
  })
})
