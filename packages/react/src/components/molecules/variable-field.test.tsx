import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { VariableField, type VariableFieldProps } from "./variable-field"

const OPTIONS = [
  { id: "nombre", label: "Nombre", hint: "Anna" },
  { id: "hora", label: "Hora de la cita", hint: "10:30" },
]

function Field({ start = "", ...props }: Partial<VariableFieldProps> & { start?: string }) {
  const [value, setValue] = useState(start)
  return <VariableField aria-label="Asunto" options={OPTIONS} value={value} onChange={setValue} {...props} />
}
const insert = async (name: string) => {
  fireEvent.click(screen.getByRole("combobox", { name: "Insertar un dato" }))
  fireEvent.click(await screen.findByRole("option", { name: new RegExp(name) }))
}
const field = () => screen.getByRole("textbox", { name: "Asunto" }) as HTMLInputElement

describe("VariableField", () => {
  it("el dato entra donde está el cursor, y se sigue escribiendo detrás", async () => {
    render(<Field start="Hola, : te esperamos" />)
    field().focus()
    field().setSelectionRange(6, 6)
    await insert("Nombre")
    expect(field().value).toBe("Hola, {{nombre}}: te esperamos")
    await waitFor(() => expect(document.activeElement).toBe(field()))
    expect([field().selectionStart, field().selectionEnd]).toEqual([16, 16])
  })

  it("sustituye lo que esté marcado", async () => {
    render(<Field start="Tu cita es a las DIEZ" />)
    field().focus()
    field().setSelectionRange(17, 21)
    await insert("Hora")
    expect(field().value).toBe("Tu cita es a las {{hora}}")
  })

  it("si no se había entrado en el campo, va al final", async () => {
    render(<Field start="Hola, " />)
    field().setSelectionRange(0, 0)
    await insert("Nombre")
    expect(field().value).toBe("Hola, {{nombre}}")
  })

  it("con varias líneas es un cuadro de texto, y se une a su etiqueta y a su error", () => {
    render(<Field multiline rows={5} id="cuerpo" aria-invalid aria-describedby="cuerpo-error" />)
    const area = screen.getByRole("textbox")
    expect([area.tagName, area.id, area.getAttribute("rows"), area.getAttribute("aria-invalid"), area.getAttribute("aria-describedby")]).toEqual(["TEXTAREA", "cuerpo", "5", "true", "cuerpo-error"])
  })

  it("apagado, ni se escribe ni se insertan datos", () => {
    render(<Field disabled />)
    expect(field().disabled).toBe(true)
    expect(screen.queryByRole("combobox", { name: "Insertar un dato" })?.hasAttribute("disabled") ?? true).toBe(true)
  })

  it("escribir a mano sigue igual", () => {
    const onChange = vi.fn()
    render(<VariableField aria-label="Asunto" options={OPTIONS} value="Hol" onChange={onChange} />)
    fireEvent.change(field(), { target: { value: "Hola" } })
    expect(onChange).toHaveBeenCalledWith("Hola")
  })
})
