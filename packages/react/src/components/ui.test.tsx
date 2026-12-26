import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { Calendar } from "./ui/calendar"
import { DatePicker } from "./molecules/date-picker"
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "./ui/dialog"
import { PaginationNext, PaginationPrevious } from "./ui/pagination"
import { Spinner } from "./ui/spinner"

afterEach(cleanup)

describe("textos de serie en español", () => {
  it("diálogo, paginación y giro de carga", () => {
    render(
      <>
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Título</DialogTitle>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
        <PaginationPrevious />
        <PaginationNext />
        <Spinner />
      </>,
    )
    expect(screen.getAllByText("Cerrar")).toHaveLength(2)
    expect(screen.getByLabelText("Ir a la página anterior").textContent).toBe("Anterior")
    expect(screen.getByLabelText("Ir a la página siguiente").textContent).toBe("Siguiente")
    expect(screen.getByLabelText("Cargando")).toBeTruthy()
  })

  it("calendario, con la semana de lunes a domingo", () => {
    const { container } = render(<Calendar defaultMonth={new Date(2026, 11, 1)} />)
    expect(screen.getByText("diciembre 2026")).toBeTruthy()
    expect([...container.querySelectorAll("th")].map((th) => th.textContent)).toEqual(["lu", "ma", "mi", "ju", "vi", "sá", "do"])
    expect(screen.getByLabelText("Ir al mes siguiente")).toBeTruthy()
  })
})

describe("DatePicker", () => {
  it("de campo escribe la fecha en dd/mm/aaaa y se puede quitar", () => {
    const onChange = vi.fn()
    render(<DatePicker size="field" value="2026-11-01" onChange={onChange} clearable />)
    expect(screen.getByRole("button", { name: /01\/11\/2026/ })).toBeTruthy()
    fireEvent.click(screen.getByLabelText("Quitar fecha"))
    expect(onChange).toHaveBeenCalledWith(null)
  })
})
