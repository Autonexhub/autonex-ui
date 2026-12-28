import { ClipboardTextIcon } from "@phosphor-icons/react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { PanelBlock, PanelBlocks, PanelRow, PanelRows } from "./panel-blocks"
import { SortableHandle, SortableItem, SortableList } from "./sortable"

afterEach(cleanup)

const data = { icon: <ClipboardTextIcon />, title: "Datos solicitados", summary: "Nombre y teléfono", description: "En este orden." }

describe("PanelBlock", () => {
  it("se abre y se cierra desde su título, y cerrado no deja nada de dentro", () => {
    render(<PanelBlocks variant="steps"><PanelBlock {...data}>Los campos</PanelBlock></PanelBlocks>)
    const title = screen.getByRole("button", { name: /^Datos solicitados/ })
    expect(screen.getByRole("heading", { level: 3 }).contains(title)).toBe(true)
    expect(title.getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByText("Los campos")).toBeNull()

    fireEvent.click(title)
    expect(title.getAttribute("aria-expanded")).toBe("true")
    expect(screen.getByText("Los campos")).toBeTruthy()
  })

  it("si falta algo se dice sin abrirlo", () => {
    const { rerender } = render(<PanelBlock {...data} pending>Los campos</PanelBlock>)
    expect(screen.getByText("Pendiente")).toBeTruthy()
    rerender(<PanelBlock {...data} pending labels={{ pending: "Pendent" }}>Los campos</PanelBlock>)
    expect(screen.getByText("Pendent")).toBeTruthy()
    rerender(<PanelBlock {...data}>Los campos</PanelBlock>)
    expect(screen.queryByText("Pendent")).toBeNull()
  })

  it("lo puede abrir la página, como cuando un campo de dentro tiene un error", () => {
    render(<PanelBlock {...data} open>Los campos</PanelBlock>)
    expect(screen.getByText("Los campos")).toBeTruthy()
  })
})

describe("PanelRow", () => {
  it("sus campos se abren en la misma fila", () => {
    render(<PanelRows><PanelRow title="Teléfono" description="Texto">Los campos del teléfono</PanelRow></PanelRows>)
    fireEvent.click(screen.getByRole("button", { name: "Editar Teléfono" }))
    expect(screen.getByRole("listitem").textContent).toContain("Los campos del teléfono")
  })

  it("sin campos no se abre", () => {
    render(<PanelRows><PanelRow title="Teléfono" /></PanelRows>)
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("se ordena como cualquier fila de `SortableList`", () => {
    render(
      <SortableList ids={["tel"]} onReorder={() => undefined}>
        <SortableItem id="tel"><PanelRow title="Teléfono" handle={<SortableHandle label="Mover Teléfono" />}>Los campos</PanelRow></SortableItem>
      </SortableList>,
    )
    expect(screen.getByRole("list").contains(screen.getByRole("listitem"))).toBe(true)
    expect(screen.getByRole("button", { name: "Mover Teléfono" }).getAttribute("aria-roledescription")).toBe("ordenable")
  })
})
