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

  it("con `showValue` nombra lo elegido, dos como mucho", () => {
    const centros = ["Serrano", "Santander", "Retiro", "Chamberí"].map((label) => ({ id: label, label }))
    const button = (selected: string[]) => {
      cleanup()
      render(<FilterPopover label="Centro" options={centros} selected={selected} onChange={() => {}} showValue />)
      return screen.getByRole("button").textContent
    }
    expect(button([])).toBe("Centro")
    expect(button(["Serrano", "Santander"])).toBe("Centro: Serrano, Santander")
    expect(isActive()).toBe(true)
    expect(button(["Chamberí", "Serrano", "Santander", "Retiro"])).toBe("Centro: Serrano, Santander y 2 más")
  })

  it("sin número no guarda su hueco", () => {
    render(<FilterTrigger label="Columnas" />)
    expect(screen.getByRole("button").textContent).toBe("Columnas")
  })
})
