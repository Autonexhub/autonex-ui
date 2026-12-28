import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { ColorField, type ColorFieldProps } from "./color-field"

const onChange = vi.fn()
function Field({ start = "", ...props }: Partial<ColorFieldProps> & { start?: string }) {
  const [value, setValue] = useState(start)
  return (
    <>
      <label htmlFor="color">Color</label>
      <ColorField id="color" value={value} onChange={(next) => { onChange(next); setValue(next) }} {...props} />
    </>
  )
}
const code = () => screen.getByRole("textbox", { name: "Color" }) as HTMLInputElement
const swatch = () => screen.getByLabelText("Elegir un color") as HTMLInputElement
const write = (text: string) => {
  fireEvent.change(code(), { target: { value: text } })
  fireEvent.blur(code())
}

describe("ColorField", () => {
  it("la muestra enseña el color escrito y, si no hay, el de por defecto", () => {
    render(<Field placeholder="#6366f1" />)
    expect(swatch().value).toBe("#6366f1")
    write("#0f766e")
    expect(swatch().value).toBe("#0f766e")
  })

  it("lo elegido en la muestra se escribe en el campo", () => {
    render(<Field />)
    fireEvent.change(swatch(), { target: { value: "#ff8800" } })
    expect(code().value).toBe("#ff8800")
  })

  it.each([["ABC", "#aabbcc"], ["#Fa0", "#ffaa00"], [" 0F766E ", "#0f766e"], ["#0f766e", "#0f766e"], ["", ""]])("al salir, «%s» queda como «%s»", (text, expected) => {
    render(<Field />)
    write(text)
    expect(code().value).toBe(expected)
  })

  it("lo que no es un color se queda escrito, con el error que le ponga la página", () => {
    render(<Field aria-invalid aria-describedby="error" />)
    write("azul")
    expect(code().value).toBe("azul")
    expect([code().getAttribute("aria-invalid"), code().getAttribute("aria-describedby")]).toEqual(["true", "error"])
  })

  it("apagado, tampoco se elige en la muestra", () => {
    render(<Field disabled labels={{ pick: "Tria un color" }} />)
    expect([code().disabled, (screen.getByLabelText("Tria un color") as HTMLInputElement).disabled]).toEqual([true, true])
  })
})
