import { useState } from "react"
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog"
import { KanbanBoard, KanbanCard, KanbanColumn } from "./kanban"
import { SortableGroup, SortableGroups, SortableItem, SortableList, SortableRow, type SortableGroupsProps, type SortableLabels } from "./sortable"

/** happy-dom no coloca nada: cada grupo va a 300 px del anterior y cada fila, 60 px por debajo de la de antes. */
beforeEach(() => {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const flying = this.closest<HTMLElement>("[data-testid=vuela]")?.parentElement?.style ?? (this as HTMLElement).style
    if (flying?.position === "fixed" && flying.left) return new DOMRect(...[flying.left, flying.top, flying.width, flying.height].map(parseFloat))
    const group = this.closest("[data-group], [role=list]")
    if (!group) return new DOMRect(0, 0, 0, 0)
    const x = [...document.querySelectorAll("[data-group], [role=list]")].indexOf(group) * 300
    if (this === group) return new DOMRect(x, 0, 280, 600)
    const rows = [...group.querySelectorAll("[data-item], [role=listitem]")]
    const row = rows.findIndex((item) => item.contains(this))
    return row === -1 ? new DOMRect(x, 0, 280, 0) : new DOMRect(x, 50 + row * 60, 280, 50)
  })
})
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

const wait = () => act(() => new Promise((done) => setTimeout(done, 20)))
/** Una tecla en lo que tiene el foco, con el tiempo que tarda en colocarse lo que se mueve. */
async function press(...codes: string[]) {
  for (const code of codes) {
    fireEvent.keyDown(document.activeElement ?? document.body, { code, key: code === "Space" ? " " : code })
    await wait()
  }
}
const said = () => screen.getByRole("status").textContent

const NAMES: Record<string, string> = { a: "Ana", b: "Berta", c: "Carlos" }

describe("SortableList", () => {
  function List({ onReorder, ...props }: { onReorder?: (ids: string[]) => void; labels?: Partial<SortableLabels> }) {
    const [ids, setIds] = useState(["a", "b", "c"])
    return (
      <SortableList
        ids={ids}
        onReorder={(next) => {
          setIds(next)
          onReorder?.(next)
        }}
        {...props}
      >
        {ids.map((id) => (
          <SortableRow key={id} id={id} handleLabel={`Mover a ${NAMES[id]}`}>
            {NAMES[id]}
          </SortableRow>
        ))}
      </SortableList>
    )
  }
  const names = () => screen.getAllByRole("listitem").map((row) => row.textContent)

  it("con el teclado: espacio la coge, las flechas la llevan y espacio la suelta", async () => {
    const onReorder = vi.fn()
    render(<List onReorder={onReorder} />)
    screen.getByRole("button", { name: "Mover a Ana" }).focus()
    await press("Space")
    expect(said()).toBe("Cogido. Puesto 1 de 3.")
    await press("ArrowDown")
    expect(said()).toBe("Puesto 2 de 3.")
    await press("ArrowDown", "Space")
    expect(onReorder.mock.calls).toEqual([[["b", "c", "a"]]])
    expect(names()).toEqual(["Berta", "Carlos", "Ana"])
    expect(said()).toBe("Soltado. Puesto 3 de 3.")
  })

  it.each([
    ["Ana", "ArrowDown", ["b", "a", "c"]],
    ["Carlos", "ArrowUp", ["a", "c", "b"]],
  ])("una fila mucho más alta que las demás, como una abierta, no se salta: %s con %s", async (name, key, order) => {
    const heights: Record<string, number> = { Ana: 60, Berta: 270, Carlos: 60 }
    vi.mocked(Element.prototype.getBoundingClientRect).mockImplementation(function (this: Element) {
      const rows = [...document.querySelectorAll("[role=listitem]")]
      const row = rows.findIndex((item) => item.contains(this))
      const top = rows.slice(0, Math.max(0, row)).reduce((sum, item) => sum + heights[item.textContent!], 0)
      return new DOMRect(0, top, 280, row === -1 ? 390 : heights[rows[row].textContent!])
    })
    const onReorder = vi.fn()
    render(<List onReorder={onReorder} />)
    screen.getByRole("button", { name: `Mover a ${name}` }).focus()
    await press("Space", key, "Space")
    expect(onReorder).toHaveBeenCalledWith(order)
  })

  it("Escape la deja donde estaba y no cierra la ventana en la que está", async () => {
    const onReorder = vi.fn()
    const onOpenChange = vi.fn()
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Ordenar</DialogTitle>
          <DialogDescription>Arrastra para reordenar</DialogDescription>
          <List onReorder={onReorder} />
        </DialogContent>
      </Dialog>,
    )
    screen.getByRole("button", { name: "Mover a Ana" }).focus()
    await press("Space", "ArrowDown", "Escape")
    expect(names()).toEqual(["Ana", "Berta", "Carlos"])
    expect(onReorder).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
    await press("Escape")
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("lo que se oye se puede cambiar", async () => {
    render(<List labels={{ picked: "Agafat.", place: (place, total) => `Lloc ${place} de ${total}` }} />)
    screen.getByRole("button", { name: "Mover a Berta" }).focus()
    await press("Space")
    expect(said()).toBe("Agafat. Lloc 2 de 3.")
  })
})

type Status = "pendiente" | "curso" | "hecha"
const STATUS: Record<Status, string> = { pendiente: "Pendiente", curso: "En progreso", hecha: "Resuelta" }
const START: Record<Status, number[]> = { pendiente: [1, 2], curso: [3, 4], hecha: [] }

function Board({ start = START, disabled, onOpen, ...props }: Partial<SortableGroupsProps<Status, number>> & { start?: Record<Status, number[]>; disabled?: boolean; onOpen?: (id: number) => void }) {
  return (
    <SortableGroups groups={start} onMove={() => {}} groupLabel={(status) => STATUS[status]} overlay={(id) => <p data-testid="vuela">{`Vuela la ${id}`}</p>} {...props}>
      {(groups) => (
        <KanbanBoard>
          {(Object.keys(STATUS) as Status[]).map((status) => (
            <SortableGroup key={status} id={status}>
              <KanbanColumn data-group={status} title={STATUS[status]}>
                {groups[status].map((id) => (
                  <SortableItem key={id} id={id} disabled={disabled}>
                    <KanbanCard data-item={id} onClick={() => onOpen?.(id)}>{`Tarjeta ${id}`}</KanbanCard>
                  </SortableItem>
                ))}
              </KanbanColumn>
            </SortableGroup>
          ))}
        </KanbanBoard>
      )}
    </SortableGroups>
  )
}
const card = (id: number) => screen.getByRole("button", { name: `Tarjeta ${id}` })
const inColumn = (status: Status) => [...document.querySelectorAll(`[data-group=${status}] [data-item]`)].map((item) => Number(item.getAttribute("data-item")))

describe("SortableGroups", () => {
  it("de un grupo a otro: dice en cuál queda y delante de cuál", async () => {
    const onMove = vi.fn()
    render(<Board onMove={onMove} />)
    card(1).focus()
    await press("Space", "ArrowRight")
    expect(inColumn("pendiente")).toEqual([2])
    expect(inColumn("curso")).toEqual([1, 3, 4])
    expect(said()).toBe("En progreso, puesto 1 de 3.")
    expect(document.querySelector("[data-drop-target]")?.getAttribute("data-group")).toBe("curso")
    await press("Space")
    expect(onMove.mock.calls).toEqual([[1, "curso", 3]])
  })

  it("quieta, no lleva una transición que anule la de su color, tampoco al llegar otra vez la misma lista", () => {
    const { rerender } = render(<Board />)
    rerender(<Board start={{ pendiente: [1, 2], curso: [3, 4], hecha: [] }} />)
    expect([1, 2, 3, 4].map((id) => card(id).style.transition)).toEqual(["", "", "", ""])
  })

  it("a un grupo vacío, y al final de otro, sin nadie detrás", async () => {
    const onMove = vi.fn()
    render(<Board start={{ pendiente: [1], curso: [], hecha: [] }} onMove={onMove} />)
    card(1).focus()
    await press("Space", "ArrowRight", "Space")
    expect(onMove.mock.calls).toEqual([[1, "curso", null]])
  })

  it("si vuelve a su sitio, no se mueve nada", async () => {
    const onMove = vi.fn()
    render(<Board onMove={onMove} />)
    card(1).focus()
    await press("Space", "ArrowDown", "ArrowUp", "Space")
    expect(onMove).not.toHaveBeenCalled()
  })

  it("con el orden de la página, dentro de su grupo se queda igual y en otro va al final", async () => {
    const onMove = vi.fn()
    render(<Board fixedOrder onMove={onMove} />)
    card(1).focus()
    await press("Space", "ArrowDown", "Space")
    expect(onMove).not.toHaveBeenCalled()
    await press("Space", "ArrowRight")
    expect(inColumn("curso")).toEqual([3, 4, 1])
    expect(said()).toBe("En progreso.")
    await press("Space")
    expect(onMove.mock.calls).toEqual([[1, "curso", null]])
    expect(said()).toBe("Soltado. En progreso.")
  })

  it("mientras se guarda se queda donde se ha soltado, y si no se guarda vuelve", async () => {
    let fail = () => {}
    const onMove = () => new Promise<void>((_, reject) => (fail = () => reject(new Error("sin red"))))
    render(<Board onMove={onMove} />)
    card(1).focus()
    await press("Space", "ArrowRight", "Space")
    expect(inColumn("curso")).toEqual([1, 3, 4])
    fail()
    await wait()
    expect(inColumn("pendiente")).toEqual([1, 2])
  })

  it("la página manda en cuanto cambia lo suyo", async () => {
    const { rerender } = render(<Board />)
    card(1).focus()
    await press("Space", "ArrowRight", "Space")
    rerender(<Board start={{ pendiente: [], curso: [3], hecha: [1, 2, 4] }} />)
    expect(inColumn("hecha")).toEqual([1, 2, 4])
    expect(inColumn("curso")).toEqual([3])
  })

  it("espacio la coge e Intro la abre. Sin permiso para moverla, los dos la abren", async () => {
    const onOpen = vi.fn()
    const { rerender } = render(<Board onOpen={onOpen} />)
    card(1).focus()
    await press("Enter")
    expect(onOpen).toHaveBeenCalledTimes(1)
    await press("Space")
    expect(card(1).hasAttribute("data-dragging")).toBe(true)
    await press("Enter")
    expect(card(1).hasAttribute("data-dragging")).toBe(false)
    expect(onOpen).toHaveBeenCalledTimes(1)
    rerender(<Board onOpen={onOpen} disabled />)
    card(1).focus()
    await press("Space", "Enter")
    expect(card(1).hasAttribute("data-dragging")).toBe(false)
    expect(onOpen).toHaveBeenCalledTimes(3)
  })

  it("lo que va bajo el cursor es lo que pinte la página, y su hueco se queda", async () => {
    render(<Board />)
    card(2).focus()
    await press("Space")
    expect(within(document.body).getByText("Vuela la 2")).toBeTruthy()
    expect(inColumn("pendiente")).toEqual([1, 2])
  })
})
