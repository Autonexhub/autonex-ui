import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { act, createEvent, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { EmailsField, type EmailsFieldProps } from "./emails-field"

const onChange = vi.fn()
function Field({ start = [], ...props }: Partial<EmailsFieldProps> & { start?: string[] }) {
  const [value, setValue] = useState(start)
  return (
    <>
      <label htmlFor="avisos">Avisos</label>
      <EmailsField id="avisos" value={value} onChange={(next) => { onChange(next); setValue(next) }} {...props} />
    </>
  )
}
const field = () => screen.getByRole("combobox", { name: "Avisos" }) as HTMLInputElement
// Sin `inputType`, Base UI lo toma por el autocompletado del navegador y no abre la lista.
const type = (text: string) => act(() => { field().focus(); fireEvent.input(field(), { target: { value: text }, inputType: "insertText" }) })
const chips = () => [...document.querySelectorAll("[data-slot=combobox-chip]")].map((c) => c.textContent)
const paste = (text: string) => {
  const event = createEvent.paste(field(), { clipboardData: { getData: () => text } })
  fireEvent(field(), event)
  return event
}

describe("EmailsField", () => {
  it.each([["una coma", "ana@ejemplo.com,"], ["un punto y coma", "ana@ejemplo.com;"], ["un espacio", "ana@ejemplo.com "]])("al escribir %s, el correo pasa a su etiqueta", (_, text) => {
    render(<Field />)
    type(text)
    expect(chips()).toEqual(["ana@ejemplo.com"])
    expect(field().value).toBe("")
  })

  it("Intro lo añade y no manda el formulario; sin nada escrito, sí lo manda", () => {
    render(<Field start={["luis@ejemplo.com"]} />)
    type("Ana@Ejemplo.com")
    expect(fireEvent.keyDown(field(), { key: "Enter" })).toBe(false)
    expect(chips()).toEqual(["luis@ejemplo.com", "ana@ejemplo.com"])
    expect(fireEvent.keyDown(field(), { key: "Enter" })).toBe(true)
  })

  it("al salir del campo entra lo que estuviera escrito", () => {
    render(<Field />)
    type("ana@ejemplo.com")
    act(() => field().blur())
    expect(chips()).toEqual(["ana@ejemplo.com"])
  })

  it("se pegan varios de una vez, también como los copia un programa de correo, y ninguno sale dos veces", () => {
    render(<Field start={["luis@ejemplo.com"]} />)
    const event = paste("Ana Gil <ana@ejemplo.com>; LUIS@ejemplo.com\nmarta@ejemplo.com")
    expect(event.defaultPrevented).toBe(true)
    expect(chips()).toEqual(["luis@ejemplo.com", "ana@ejemplo.com", "marta@ejemplo.com"])
  })

  it("lo que no es un correo se queda escrito y lo dice, hasta que se arregla", () => {
    render(<Field aria-describedby="ayuda" />)
    paste("ana@ejemplo.com, pepe, luis@")
    expect(chips()).toEqual(["ana@ejemplo.com"])
    expect(field().value).toBe("pepe, luis@")
    const error = screen.getByRole("alert")
    expect(error.textContent).toBe("No son correos: pepe, luis@. Escríbelos enteros, como ana@ejemplo.com.")
    expect([field().getAttribute("aria-invalid"), field().getAttribute("aria-describedby")]).toEqual(["true", `ayuda ${error.id}`])
    type("pepe@ejemplo.com, luis@ejemplo.com")
    expect(screen.queryByRole("alert")).toBeNull()
    fireEvent.keyDown(field(), { key: "Enter" })
    expect(chips()).toEqual(["ana@ejemplo.com", "pepe@ejemplo.com", "luis@ejemplo.com"])
    type("pepe")
    act(() => field().blur())
    expect(screen.getByRole("alert").textContent).toBe("«pepe» no es un correo. Escríbelo entero, como ana@ejemplo.com.")
  })

  it("cada etiqueta se quita con su aspa", () => {
    render(<Field start={["ana@ejemplo.com", "luis@ejemplo.com"]} />)
    fireEvent.click(screen.getByRole("button", { name: "Quitar ana@ejemplo.com" }))
    expect(onChange).toHaveBeenLastCalledWith(["luis@ejemplo.com"])
  })

  describe("con `options`", () => {
    const options = [
      { id: "departamento:4", label: "Recepción", hint: "recepcion@ejemplo.com", group: "Departamentos" },
      { id: "persona:9", label: "Lucía Ferrer", hint: "lucia@ejemplo.com", group: "Personas" },
    ]
    it("se eligen por su nombre o por su correo, y se guardan por su id", async () => {
      render(<Field options={options} start={["persona:9"]} />)
      expect(chips()).toEqual(["Lucía Ferrer"])
      type("recepcion")
      fireEvent.click(await screen.findByRole("option", { name: /Recepción/ }))
      expect(onChange).toHaveBeenLastCalledWith(["persona:9", "departamento:4"])
      expect(field().value).toBe("")
    })

    it("y se puede escribir también un correo cualquiera", async () => {
      render(<Field options={options} />)
      type("otro@ejemplo.com")
      expect((await screen.findByRole("option")).textContent).toBe("otro@ejemplo.com")
      fireEvent.keyDown(field(), { key: "Enter" })
      expect(chips()).toEqual(["otro@ejemplo.com"])
    })

    it("lo que se buscaba y no se ha elegido no es un error", async () => {
      render(<Field options={options} />)
      type("luc")
      await screen.findByRole("option", { name: /Lucía/ })
      act(() => field().blur())
      expect(screen.queryByRole("alert")).toBeNull()
      await waitFor(() => expect(field().value).toBe(""))
    })
  })
})
