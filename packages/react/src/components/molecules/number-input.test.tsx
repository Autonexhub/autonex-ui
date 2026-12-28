import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { InputGroupInput } from "../ui/input-group"
import { NumberInput, type NumberInputProps } from "./number-input"

function setup({ value: initial = "", ...props }: Partial<NumberInputProps> = {}) {
  const spy = vi.fn()
  function Demo() {
    const [value, setValue] = useState(initial)
    return (
      <>
        <NumberInput aria-label="Importe" value={value} onChange={(next) => { spy(next); setValue(next) }} {...props} />
        <button type="button" onClick={() => setValue("")}>Vaciar</button>
      </>
    )
  }
  render(<Demo />)
  const field = screen.getByLabelText<HTMLInputElement>("Importe")
  return { field, spy, write: (text: string) => fireEvent.change(field, { target: { value: text } }) }
}

describe("NumberInput", () => {
  it.each([
    ["120,50", "120.5"],
    ["1.250", "1250"],
    ["1.250,75", "1250.75"],
    ["1250.75", "1250.75"],
    ["", ""],
  ])("«%s» se guarda como «%s», con el navegador en cualquier idioma", (typed, saved) => {
    const { field, spy, write } = setup({ value: "3" })
    write(typed)
    expect(spy).toHaveBeenLastCalledWith(saved)
    expect(field.type).toBe("text")
    expect(field.getAttribute("inputmode")).toBe("decimal")
  })

  it("lo guardado se lee como en el resto de la app", () => {
    expect(setup({ value: "1250.5" }).field.value).toBe("1.250,5")
  })

  it("con `decimals`, los que lleva cuando no es entero", () => {
    expect(setup({ value: "1250.5", decimals: 2 }).field.value).toBe("1.250,50")
  })

  it("con `decimals`, un entero se queda sin ellos", () => {
    expect(setup({ value: "35", decimals: 2 }).field.value).toBe("35")
  })

  it("mientras se escribe no toca la coma, y al salir lo deja bien escrito", () => {
    const { field, spy, write } = setup({ decimals: 2 })
    write("48,")
    expect(field.value).toBe("48,")
    expect(spy).toHaveBeenLastCalledWith("48")
    write("48,5")
    expect(field.value).toBe("48,5")
    fireEvent.blur(field)
    expect(field.value).toBe("48,50")
    expect(spy).toHaveBeenLastCalledWith("48.5")
  })

  it("con más decimales de la cuenta, se guarda lo que se ve", () => {
    const { field, spy, write } = setup({ decimals: 2 })
    write("48,556")
    fireEvent.blur(field)
    expect(field.value).toBe("48,56")
    expect(spy).toHaveBeenLastCalledWith("48.56")
  })

  it("pasar por el campo sin escribir no cambia nada", () => {
    const { field, spy } = setup({ value: "0.0125", decimals: 2 })
    fireEvent.focus(field)
    fireEvent.blur(field)
    expect(spy).not.toHaveBeenCalled()
  })

  it("al quitar una cifra, los puntos de los miles se recolocan", () => {
    const { field, spy, write } = setup({ value: "1250" })
    write("1.25")
    expect(field.value).toBe("125")
    expect(spy).toHaveBeenLastCalledWith("125")
  })

  it("no deja escribir letras, y lo que no es un número sale en rojo", () => {
    const { field, spy, write } = setup()
    write("12 €")
    expect(field.value).toBe("12 ")
    expect(spy).toHaveBeenLastCalledWith("12")
    expect(field.getAttribute("aria-invalid")).toBeNull()
    write("1.2.3")
    expect(spy).toHaveBeenLastCalledWith("")
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })

  it("el signo menos, solo con `negative`", () => {
    const { field, write } = setup()
    write("-5")
    expect(field.value).toBe("5")
  })

  it("con `negative`, empezar por el signo no es un error, y solo no se queda", () => {
    const { field, spy, write } = setup({ negative: true })
    write("-")
    expect(field.value).toBe("-")
    expect(field.getAttribute("aria-invalid")).toBeNull()
    fireEvent.blur(field)
    expect(field.value).toBe("")
    write("-5")
    expect(spy).toHaveBeenLastCalledWith("-5")
  })

  it("el rojo que pone la app se suma al suyo", () => {
    expect(setup({ "aria-invalid": true }).field.getAttribute("aria-invalid")).toBe("true")
  })

  it("si la app lo vacía, se vacía", () => {
    const { field, write } = setup()
    write("48,5")
    fireEvent.click(screen.getByText("Vaciar"))
    expect(field.value).toBe("")
  })

  it("junto a su unidad, con el campo de `InputGroup`", () => {
    const onBlur = vi.fn()
    const { field } = setup({ as: InputGroupInput, value: "35", onBlur })
    expect(field.getAttribute("data-slot")).toBe("input-group-control")
    fireEvent.blur(field)
    expect(onBlur).toHaveBeenCalledOnce()
  })
})
