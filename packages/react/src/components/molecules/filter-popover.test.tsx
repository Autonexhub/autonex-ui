import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { FilterPopover, FilterTrigger } from "./filter-popover"

afterEach(cleanup)

const isActive = () => screen.getByRole("button").hasAttribute("data-active")
const tarifas = [{ id: "abonado", label: "Abonado" }, { id: "general", label: "General" }]

describe("un filtro con algo elegido se nota en el botón", () => {
  it("tanto si enseña el número como si enseña el valor", () => {
    const { rerender } = render(<FilterTrigger label="Estado" count={0} />)
    expect(isActive()).toBe(false)
    rerender(<FilterTrigger label="Estado" count={2} />)
    expect(isActive()).toBe(true)
    rerender(<FilterTrigger label="Centro" value="Serrano" />)
    expect(isActive()).toBe(true)
  })

  it("uno que siempre tiene valor no filtra nada: no se marca", () => {
    render(<FilterPopover label="Tarifa" options={tarifas} selected={["abonado"]} onChange={() => {}} multi={false} required />)
    expect(screen.getByRole("button").textContent).toBe("Tarifa: Abonado")
    expect(isActive()).toBe(false)
  })

  it("sin número no guarda su hueco", () => {
    render(<FilterTrigger label="Columnas" />)
    expect(screen.getByRole("button").textContent).toBe("Columnas")
  })
})
