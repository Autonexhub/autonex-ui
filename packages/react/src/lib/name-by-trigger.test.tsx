import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { PropSelect } from "../components/molecules/prop-select"
import { FilterPopover } from "../components/molecules/filter-popover"
import { Checkbox } from "../components/ui/checkbox"
import { Combobox, ComboboxChip, ComboboxChips, ComboboxContent, ComboboxInput, ComboboxItem, ComboboxList } from "../components/ui/combobox"
import { Command, CommandInput, CommandList } from "../components/ui/command"
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "../components/ui/field"
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "../components/ui/popover"
import { RadioGroup, RadioGroupItem } from "../components/ui/radio-group"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"

afterEach(cleanup)

const technicians = (
  <ComboboxContent>
    <ComboboxList>{(name: string) => <ComboboxItem key={name} value={name}>{name}</ComboboxItem>}</ComboboxList>
  </ComboboxContent>
)

describe("lo que se abre desde un botón se llama como él para un lector de pantalla", () => {
  it("un `Popover`, por su botón o por su título", async () => {
    render(<Popover open><PopoverTrigger>Ordenar</PopoverTrigger><PopoverContent>…</PopoverContent></Popover>)
    expect(await screen.findByRole("dialog", { name: "Ordenar" })).toBeTruthy()
    cleanup()
    render(<Popover open><PopoverTrigger>?</PopoverTrigger><PopoverContent><PopoverTitle>Qué cuenta</PopoverTitle></PopoverContent></Popover>)
    expect(await screen.findByRole("dialog", { name: "Qué cuenta" })).toBeTruthy()
  })

  it("si ya tiene nombre, se respeta", async () => {
    render(<Popover open><PopoverTrigger>?</PopoverTrigger><PopoverContent aria-label="Ayuda">…</PopoverContent></Popover>)
    expect(await screen.findByRole("dialog", { name: "Ayuda" })).toBeTruthy()
  })

  it("la lista de un `Select`, por su etiqueta", async () => {
    render(
      <>
        <FieldLabel htmlFor="centro">Centro</FieldLabel>
        <Select open>
          <SelectTrigger id="centro"><SelectValue placeholder="Elige un centro" /></SelectTrigger>
          <SelectContent><SelectGroup><SelectItem value="a">Norte</SelectItem></SelectGroup></SelectContent>
        </Select>
      </>,
    )
    // Por la etiqueta y no por el campo: de él, Chrome leería lo elegido.
    const list = await screen.findByRole("listbox", { name: "Centro" })
    expect(list.getAttribute("aria-labelledby")).toBe(screen.getByText("Centro").id)
  })

  it("la lista de un `Combobox`, por su campo; y sus botones dicen qué hacen", async () => {
    const { rerender } = render(
      <Combobox items={["Ana", "Luis"]} open><ComboboxInput aria-label="Técnico" />{technicians}</Combobox>,
    )
    expect(await screen.findByRole("listbox", { name: "Técnico" })).toBeTruthy()
    rerender(<Combobox key="cerrado" items={["Ana", "Luis"]}><ComboboxInput aria-label="Técnico" />{technicians}</Combobox>)
    expect(screen.getByRole("button", { name: "Ver opciones" })).toBeTruthy()
    rerender(
      <Combobox key="chips" items={["Ana", "Luis"]} multiple defaultValue={["Ana"]}>
        <ComboboxChips><ComboboxChip>Ana</ComboboxChip></ComboboxChips>
      </Combobox>,
    )
    expect(screen.getByRole("button", { name: "Quitar Ana" })).toBeTruthy()
  })

  it("el menú de `PropSelect` y el panel de un filtro", async () => {
    render(<PropSelect value={{ id: 1, label: "Marta" }} options={[{ id: 1, label: "Marta" }]} onChange={() => {}} emptyLabel="Sin responsable" ariaLabel="Cambiar responsable" />)
    screen.getByRole("combobox", { name: "Cambiar responsable" }).click()
    expect((await screen.findByRole("dialog", { name: "Cambiar responsable" })).getAttribute("aria-label")).toBe("Cambiar responsable")
    expect(await screen.findByRole("listbox", { name: "Cambiar responsable" })).toBeTruthy()
    cleanup()
    render(<FilterPopover open label="Ciudad" options={[{ id: "m", label: "Madrid" }]} selected={["m"]} onChange={() => {}} />)
    expect(await screen.findByRole("dialog", { name: "Ciudad" })).toBeTruthy()
  })
})

describe("lo que tiene nombre sin ponérselo", () => {
  it("una opción en tarjeta: el texto de la tarjeta", () => {
    render(
      <RadioGroup aria-label="Plan">
        <FieldLabel htmlFor="pro">
          <Field orientation="horizontal">
            <FieldContent><FieldTitle>Pro</FieldTitle><FieldDescription>Tres agentes.</FieldDescription></FieldContent>
            <RadioGroupItem value="pro" id="pro" />
          </Field>
        </FieldLabel>
      </RadioGroup>,
    )
    // Dentro de su etiqueta no es un grupo: con ese papel, Chrome no lee lo que hay en él y la opción se queda sin nombre.
    expect(screen.queryByRole("group")).toBeNull()
    cleanup()
    render(<Field><Checkbox id="a" /><FieldLabel htmlFor="a">Avisar</FieldLabel></Field>)
    expect(screen.getByRole("group")).toBeTruthy()
  })

  it("el buscador de un `Command`", () => {
    render(<Command><CommandInput placeholder="Buscar…" /><CommandList /></Command>)
    expect(screen.getByRole("combobox", { name: "Buscar" })).toBeTruthy()
    cleanup()
    render(<Command label="Buscar un barrio"><CommandInput /><CommandList /></Command>)
    expect(screen.getByRole("combobox", { name: "Buscar un barrio" })).toBeTruthy()
  })
})
