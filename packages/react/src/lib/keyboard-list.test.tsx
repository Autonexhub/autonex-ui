import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { DateRangeFilter } from "../components/molecules/date-range-filter"
import { FilterBar } from "../components/molecules/filter-bar"
import { FilterPopover } from "../components/molecules/filter-popover"
import { LocationFilter } from "../components/molecules/location-filter"

const list = (name: string) => screen.getByRole("listbox", { name })

/** Abre el desplegable y entra en su lista, a la que se tiene que llegar con el tabulador. */
const open = (button: RegExp, name: string) => {
  fireEvent.click(screen.getByRole("button", { name: button }))
  expect(list(name).tabIndex).toBe(0)
  list(name).focus()
}

const press = (...keys: string[]) => keys.forEach((key) => fireEvent.keyDown(document.activeElement!, { key }))

const words = ["Uno", "Dos", "Tres", "Cuatro", "Cinco", "Seis", "Siete", "Ocho"].map((label) => ({ id: label, label }))

describe("una lista sin buscador se usa con el teclado", () => {
  it("un filtro: Espacio marca la opción en la que se está", () => {
    const onChange = vi.fn()
    render(<FilterPopover label="Tarifa" options={words.slice(0, 3)} selected={["Uno"]} onChange={onChange} />)
    open(/Tarifa/, "Tarifa")
    press("ArrowDown", " ")
    expect(onChange).toHaveBeenLastCalledWith(["Uno", "Dos"])
  })

  it("en «Limpiar selección», Intro limpia en vez de marcar, y el foco vuelve a la lista", () => {
    const onChange = vi.fn()
    render(<FilterPopover label="Tarifa" options={words.slice(0, 3)} selected={["Uno"]} onChange={onChange} />)
    open(/Tarifa/, "Tarifa")
    const clear = screen.getByText("Limpiar selección")
    clear.focus()
    press("Enter")
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(clear)
    expect(onChange).toHaveBeenLastCalledWith([])
    expect(document.activeElement).toBe(list("Tarifa"))
  })

  it("el de centros, con el nombre que les da la organización", () => {
    const onChange = vi.fn()
    render(<LocationFilter locations={[{ id: 1, name: "Serrano" }, { id: 2, name: "Retiro" }]} value="1" onChange={onChange} label="Sedes" />)
    open(/Sedes/, "Sedes")
    press("ArrowDown", "Enter")
    expect(onChange).toHaveBeenLastCalledWith("1,2")
  })

  it("«Más filtros»: al entrar en uno y al volver, el foco pasa a la lista nueva", () => {
    const fields = ["Estado", "Centro", "Canal"].map((label) => ({ key: label, label, options: [{ value: "a", label: "A" }] }))
    render(<FilterBar fields={fields} inlineLimit={1} value={{ values: {} }} onChange={() => {}} />)
    open(/Más filtros/, "Más filtros")
    press("ArrowDown", "Enter")
    expect(document.activeElement).toBe(list("Canal"))
    fireEvent.click(screen.getByText("Volver"))
    expect(document.activeElement).toBe(list("Más filtros"))
  })

  it("«Vista», en la barra", () => {
    const onChange = vi.fn()
    render(<FilterBar fields={[]} sorts={[{ value: "new", label: "Más recientes" }, { value: "old", label: "Más antiguas" }]} groupBys={[{ value: "status", label: "Estado" }]} value={{ values: {}, sort: "new" }} onChange={onChange} />)
    open(/Vista/, "Vista")
    press("End", " ")
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ sort: "old" }))
  })

  it("los rangos de fechas", () => {
    const onDateChange = vi.fn()
    render(<DateRangeFilter onDateChange={onDateChange} />)
    open(/./, "Seleccionar rango de fechas")
    press("ArrowDown", " ")
    expect(onDateChange).toHaveBeenCalledOnce()
  })

  it("con buscador se escribe en él: la lista no es otra parada, y Espacio no marca", () => {
    const onChange = vi.fn()
    render(<FilterPopover label="Barrio" options={words} selected={[]} onChange={onChange} />)
    fireEvent.click(screen.getByRole("button", { name: /Barrio/ }))
    expect(list("Barrio").tabIndex).toBe(-1)
    screen.getByRole("combobox").focus()
    press(" ")
    expect(onChange).not.toHaveBeenCalled()
  })
})
