import { fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog"
import { TooltipProvider } from "../ui/tooltip"
import { RowNav } from "./row-nav"

const onPrevious = vi.fn()
const onNext = vi.fn()
beforeEach(() => {
  onPrevious.mockClear()
  onNext.mockClear()
})
const nav = <RowNav index={3} total={1300} onPrevious={onPrevious} onNext={onNext} />
const show = (ui = nav) => render(<TooltipProvider>{ui}</TooltipProvider>)

describe("RowNav", () => {
  it("dice por cuál va y lleva a la de al lado", () => {
    show()
    expect(screen.getByText("3 de 1.300")).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }))
    expect(onNext).toHaveBeenCalledOnce()
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }))
    expect(onPrevious).toHaveBeenCalledOnce()
  })

  it("en la primera no hay anterior, y K no hace nada", () => {
    show(<RowNav index={1} total={2} onNext={onNext} />)
    expect((screen.getByRole("button", { name: "Anterior" }) as HTMLButtonElement).disabled).toBe(true)
    fireEvent.keyDown(document.body, { key: "k" })
    expect(onNext).not.toHaveBeenCalled()
  })

  it("J lleva a la siguiente y K a la anterior, también con las mayúsculas puestas", () => {
    show()
    fireEvent.keyDown(document.body, { key: "j" })
    fireEvent.keyDown(document.body, { key: "J" })
    expect(onNext).toHaveBeenCalledTimes(2)
    fireEvent.keyDown(document.body, { key: "k" })
    expect(onPrevious).toHaveBeenCalledOnce()
  })

  it("mientras se escribe, en un menú o con otra tecla pulsada, son una letra más", () => {
    show(
      <>
        {nav}
        <input aria-label="Nota" />
        <div role="menu">
          <button>Destacar</button>
        </div>
      </>,
    )
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "j" })
    fireEvent.keyDown(screen.getByText("Destacar"), { key: "j" })
    fireEvent.keyDown(document.body, { key: "j", metaKey: true })
    fireEvent.keyDown(document.body, { key: "k", ctrlKey: true })
    expect(onNext).not.toHaveBeenCalled()
    expect(onPrevious).not.toHaveBeenCalled()
  })

  it("con una ventana encima no se mueve lo de debajo, y si las flechas viven en ella, sí", () => {
    const { rerender } = show(
      <>
        {nav}
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>¿Eliminar?</DialogTitle>
          </DialogContent>
        </Dialog>
      </>,
    )
    fireEvent.keyDown(document.body, { key: "j" })
    expect(onNext).not.toHaveBeenCalled()

    rerender(
      <TooltipProvider>
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Anna Puig</DialogTitle>
            {nav}
          </DialogContent>
        </Dialog>
      </TooltipProvider>,
    )
    fireEvent.keyDown(document.body, { key: "j" })
    expect(onNext).toHaveBeenCalledOnce()
  })
})
