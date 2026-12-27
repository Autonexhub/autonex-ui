import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Alert, AlertAction, AlertTitle } from "./ui/alert"
import { Calendar } from "./ui/calendar"
import { DatePicker } from "./molecules/date-picker"
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "./ui/dialog"
import { PaginationNext, PaginationPrevious } from "./ui/pagination"
import { Toaster, toast } from "./ui/sonner"
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet"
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

describe("esquinas del calendario", () => {
  const day = (n: number) => new Date(2026, 11, n)
  const cell = (n: number) => document.querySelector(`td[data-day="2026-12-${String(n).padStart(2, "0")}"]`)!
  /** Lo que une el primer y el último día de un rango con los del medio. */
  const joinHidden = (n: number, when: string) => cell(n).className.split(" ").includes(`${when}:after:hidden`)

  it("hoy sigue redondo al elegirlo: cuadrado asomaría detrás del día, que es un círculo", () => {
    render(<Calendar mode="single" today={day(16)} selected={day(16)} />)
    expect(cell(16).className).toContain("bg-muted")
    expect(cell(16).className).not.toContain("rounded-none")
  })

  it("en medio de un rango, hoy no pinta su fondo: taparía la curva con la que acaba la semana", () => {
    render(<Calendar mode="range" today={day(13)} selected={{ from: day(9), to: day(18) }} />)
    expect(cell(13).querySelector("button")!.dataset.rangeMiddle).toBe("true")
    expect(cell(13).className.split(" ")).toContain("has-data-[range-middle=true]:bg-transparent")
  })

  it("un rango de un solo día no pinta la unión con el siguiente", () => {
    render(<Calendar mode="range" today={day(1)} selected={{ from: day(16), to: day(16) }} />)
    expect(cell(16).querySelector("button")!.dataset).toMatchObject({ rangeStart: "true", rangeEnd: "true" })
    expect(joinHidden(16, "has-[[data-range-start=true][data-range-end=true]]")).toBe(true)
  })

  it.each([
    ["sin semanas", false, "first"],
    ["con el número de semana delante", true, "nth-2"],
  ])("ni la pinta al acabar la semana, %s", (_, showWeekNumber, monday) => {
    render(<Calendar mode="range" showWeekNumber={showWeekNumber} today={day(1)} selected={{ from: day(13), to: day(21) }} />)
    expect(joinHidden(13, "last")).toBe(true)
    expect(joinHidden(21, monday)).toBe(true)
  })
})

describe("Alert", () => {
  it.each([
    ["sin icono", null, "has-data-[slot=alert-action]:grid-cols-[1fr_auto]", "col-start-2"],
    ["con icono", <svg key="icono" />, "has-[>svg]:has-data-[slot=alert-action]:grid-cols-[auto_1fr_auto]", "group-has-[>svg]/alert:col-start-3"],
  ])("su botón va en una columna propia, no encima del texto, %s", (_, icon, columns, column) => {
    render(
      <Alert>
        {icon}
        <AlertTitle>No se ha podido cargar</AlertTitle>
        <AlertAction>Volver a intentarlo</AlertAction>
      </Alert>,
    )
    const action = screen.getByText("Volver a intentarlo").className.split(" ")
    expect(action).not.toContain("absolute")
    expect(action).toContain(column)
    expect(screen.getByRole("alert").className.split(" ")).toContain(columns)
  })
})

describe("Toaster", () => {
  it("es un `Alert` que flota: sus esquinas, entero de su color suave y sin borde", async () => {
    render(<Toaster />)
    act(() => void toast.success("Cambios guardados"))
    const box = (await screen.findByText("Cambios guardados")).closest("li")!
    expect(box.dataset.richColors).toBe("true")
    const value = (name: string) => box.closest("ol")!.style.getPropertyValue(name)
    expect(value("--border-radius")).toBe("var(--radius-2xl)")
    expect(value("--success-bg")).toContain("var(--success-soft)")
    expect(value("--success-border")).toBe("transparent")
    // `--success-text` es también una variable de sonner: con ese nombre se leería la suya, no la del tema.
    expect(value("--success-text")).toBe("var(--text-color-success)")
  })

  it("su botón lleva las esquinas de los botones", async () => {
    render(<Toaster />)
    act(() => void toast("Contacto borrado", { action: { label: "Deshacer", onClick: () => {} } }))
    expect((await screen.findByRole("button", { name: "Deshacer" })).className).toContain("rounded-4xl!")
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

describe("panel sin velo", () => {
  beforeEach(() => localStorage.clear())
  const width = () => screen.getByRole("dialog").style.getPropertyValue("--panel-width")
  const panel = (size?: "lg") => {
    render(
      <Sheet open modal={false}>
        <SheetContent inline size={size} aria-describedby={undefined}>
          <SheetTitle>Añadir a alguien</SheetTitle>
        </SheetContent>
      </Sheet>,
    )
    return screen.getByRole("dialog").className.split(" ")
  }

  it("mide 440 px para rellenar y 560 para leer, y en el móvil ocupa toda la pantalla", () => {
    const form = panel()
    expect(width()).toBe("440px")
    expect(form).toContain("data-[side=right]:w-full")
    expect(form).not.toContain("data-[side=right]:w-3/4")
    cleanup()
    panel("lg")
    expect(width()).toBe("560px")
  })

  it("se amplía con su botón y lo recuerda la próxima vez, sin mezclar los dos anchos", () => {
    panel()
    fireEvent.click(screen.getByRole("button", { name: "Ampliar" }))
    expect(width()).toBe("960px")
    cleanup()
    panel("lg")
    expect(width()).toBe("560px")
    cleanup()
    panel()
    expect(width()).toBe("960px")
    fireEvent.click(screen.getByRole("button", { name: "Reducir" }))
    expect(width()).toBe("440px")
  })

  it("se amplía con las flechas, sin bajar de su ancho ni pasar del máximo", () => {
    panel()
    const edge = screen.getByRole("separator", { name: "Ancho del panel" })
    fireEvent.keyDown(edge, { key: "ArrowRight" })
    expect(width()).toBe("440px")
    fireEvent.keyDown(edge, { key: "ArrowLeft" })
    expect(width()).toBe("480px")
    fireEvent.keyDown(edge, { key: "End" })
    fireEvent.keyDown(edge, { key: "ArrowLeft" })
    expect(edge.getAttribute("aria-valuenow")).toBe("960")
    fireEvent.keyDown(edge, { key: "Home" })
    expect(width()).toBe("440px")
  })

  it("no tapa la página", () => {
    panel()
    expect(document.querySelector("[data-slot=sheet-overlay]")).toBeNull()
  })
})
