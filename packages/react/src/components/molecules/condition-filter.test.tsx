import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, within } from "@testing-library/react"
import { useState } from "react"
import type { Condition, ConditionField, ConditionGroup } from "../../lib/conditions"
import { ConditionGroups } from "./condition-filter"
import { FilterBar, applyLocalFilters, type FilterBarState } from "./filter-bar"

const FIELDS: ConditionField[] = [
  { key: "name", label: "Nombre", kind: "text" },
  { key: "amount", label: "Importe", kind: "number" },
  { key: "stage", label: "Etapa", kind: "select", options: [{ value: "new", label: "Nuevo" }, { value: "won", label: "Ganado" }] },
  { key: "tags", label: "Etiquetas", kind: "tags", values: ["Bono", "Baja"] },
  { key: "old", label: "Antiguo", kind: "text", filterable: false },
]

const pick = (label: string, option: string) => {
  const input = screen.getByRole("combobox", { name: label })
  if (input instanceof HTMLInputElement) fireEvent.mouseDown(input)
  else fireEvent.click(input)
  fireEvent.click(screen.getByRole("option", { name: option }))
}
const write = (text: string) => fireEvent.change(screen.getByLabelText("Valor"), { target: { value: text } })
const submit = (name: string) => fireEvent.submit(screen.getByRole("button", { name }).closest("form")!)

describe("FilterBar con condiciones", () => {
  function Bar({ initial = [], spy }: { initial?: Condition[]; spy?: (state: FilterBarState) => void }) {
    const [state, setState] = useState<FilterBarState>({ values: {}, conditions: initial })
    return <FilterBar fields={[]} conditionFields={FIELDS} value={state} onChange={(next) => { spy?.(next); setState(next) }} />
  }

  it("se añade una y sale su píldora", () => {
    const spy = vi.fn()
    render(<Bar spy={spy} />)
    fireEvent.click(screen.getByRole("button", { name: "Añadir filtro" }))
    const add = () => within(screen.getByRole("dialog")).getByRole<HTMLButtonElement>("button", { name: "Añadir filtro" })
    expect(add().disabled).toBe(true)
    pick("Dato", "Nombre")
    expect(add().disabled).toBe(true)
    write("Ana")
    fireEvent.submit(add().closest("form")!)
    expect(spy).toHaveBeenLastCalledWith({ values: {}, conditions: [{ field: "name", op: "contains", value: "Ana" }] })
    expect(screen.queryByRole("dialog")).toBeNull()
    expect(screen.getByText("Nombre: contiene Ana")).toBeTruthy()
  })

  it("la píldora la abre para cambiarla, el aspa la quita y «Limpiar todo», todas", async () => {
    const spy = vi.fn()
    render(<Bar spy={spy} initial={[{ field: "name", op: "contains", value: "Ana" }, { field: "stage", op: "equals", value: "new" }]} />)
    fireEvent.click(screen.getByLabelText("Cambiar Etapa: Nuevo"))
    expect(await screen.findByRole("dialog", { name: "Cambiar el filtro" })).toBeTruthy()
    pick("Valor", "Ganado")
    submit("Guardar")
    expect(spy.mock.lastCall![0].conditions[1]).toEqual({ field: "stage", op: "equals", value: "won" })
    fireEvent.click(screen.getByLabelText("Quitar Nombre: contiene Ana"))
    expect(spy.mock.lastCall![0].conditions).toEqual([{ field: "stage", op: "equals", value: "won" }])
    fireEvent.click(screen.getByText("Limpiar todo"))
    expect(spy.mock.lastCall![0].conditions).toEqual([])
  })

  it("cada dato, con lo suyo: con otro dato se empieza de nuevo", () => {
    render(<Bar />)
    fireEvent.click(screen.getByRole("button", { name: "Añadir filtro" }))
    pick("Dato", "Importe")
    write("10")
    pick("Condición", "Mayor que")
    expect(screen.getByLabelText<HTMLInputElement>("Valor").value).toBe("10")
    pick("Condición", "Tiene valor")
    expect(screen.queryByLabelText("Valor")).toBeNull()
    pick("Dato", "Etiquetas")
    expect(screen.getByRole("combobox", { name: "Condición" }).textContent).toBe("Es alguna de")
    expect(screen.getByRole("checkbox", { name: "Tiene que tenerlas todas" })).toBeTruthy()
  })

  it("«1.250» son mil doscientos cincuenta, y no uno con veinticinco", async () => {
    const spy = vi.fn()
    render(<Bar spy={spy} />)
    fireEvent.click(screen.getByRole("button", { name: "Añadir filtro" }))
    pick("Dato", "Importe")
    write("1.250")
    fireEvent.submit(screen.getByLabelText("Valor").closest("form")!)
    expect(spy.mock.lastCall![0].conditions).toEqual([{ field: "amount", op: "equals", value: "1250" }])
    fireEvent.click(screen.getByLabelText("Cambiar Importe: 1.250"))
    await screen.findByRole("dialog", { name: "Cambiar el filtro" })
    expect(screen.getByLabelText<HTMLInputElement>("Valor").value).toBe("1.250")
  })

  it("un dato que ya no se ofrece no está en la lista, pero la condición que lo usa se lee y se abre", () => {
    render(<Bar initial={[{ field: "old", op: "exists" }]} />)
    fireEvent.click(screen.getByRole("button", { name: "Añadir filtro" }))
    fireEvent.mouseDown(screen.getByRole("combobox", { name: "Dato" }))
    expect(screen.queryByRole("option", { name: "Antiguo" })).toBeNull()
    fireEvent.click(screen.getByLabelText("Cambiar Antiguo: tiene valor"))
    expect(screen.getByRole<HTMLInputElement>("combobox", { name: "Dato" }).value).toBe("Antiguo")
  })

  it("`applyLocalFilters` las aplica con lo demás", () => {
    const rows = [{ name: "Ana", amount: 10 }, { name: "Berta", amount: 90 }]
    const state: FilterBarState = { values: {}, conditions: [{ field: "amount", op: "after", value: "30" }] }
    const getFieldValue = (row: (typeof rows)[number], key: string) => row[key as "name" | "amount"]
    expect(applyLocalFilters(rows, state, { getFieldValue, conditionFields: FIELDS })).toEqual([rows[1]])
  })
})

describe("ConditionGroups", () => {
  function Groups({ initial, spy, onSubmit }: { initial: ConditionGroup[]; spy?: (groups: ConditionGroup[]) => void; onSubmit?: () => void }) {
    const [groups, setGroups] = useState(initial)
    return (
      <form onSubmit={(e) => { e.preventDefault(); onSubmit?.() }}>
        <ConditionGroups fields={FIELDS} groups={groups} onChange={(next) => { spy?.(next); setGroups(next) }} />
      </form>
    )
  }
  const ana: Condition = { field: "name", op: "contains", value: "Ana" }

  it("«O también» suma al bloque e «Y además» abre otro, sin enviar el formulario de fuera", () => {
    const spy = vi.fn()
    const onSubmit = vi.fn()
    render(<Groups initial={[{ any_of: [ana] }]} spy={spy} onSubmit={onSubmit} />)
    fireEvent.click(screen.getByRole("button", { name: "O también" }))
    pick("Dato", "Nombre")
    write("Berta")
    submit("Añadir filtro")
    expect(spy).toHaveBeenLastCalledWith([{ any_of: [ana, { field: "name", op: "contains", value: "Berta" }] }])
    fireEvent.click(screen.getByRole("button", { name: "Y además" }))
    pick("Dato", "Etapa")
    pick("Valor", "Ganado")
    submit("Añadir filtro")
    expect(spy.mock.lastCall![0]).toHaveLength(2)
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it("se cambia en su sitio, y al quitar la última se va su bloque", () => {
    const spy = vi.fn()
    render(<Groups initial={[{ any_of: [ana] }, { any_of: [{ field: "stage", op: "equals", value: "new" }] }]} spy={spy} />)
    fireEvent.click(screen.getByRole("button", { name: "Cambiar «Nombre: contiene Ana»" }))
    write("Eva")
    submit("Guardar")
    expect(spy.mock.lastCall![0][0]).toEqual({ any_of: [{ ...ana, value: "Eva" }] })
    fireEvent.click(screen.getByRole("button", { name: "Quitar «Nombre: contiene Eva»" }))
    expect(spy).toHaveBeenLastCalledWith([{ any_of: [{ field: "stage", op: "equals", value: "new" }] }])
  })
})
