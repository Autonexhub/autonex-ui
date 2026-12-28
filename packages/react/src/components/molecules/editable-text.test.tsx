import { describe, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { TooltipProvider } from "../ui/tooltip"
import { DataLink } from "./data-link"
import { EditableText, type EditableTextProps } from "./editable-text"

const setup = (props: Partial<EditableTextProps> = {}) => {
  const onSave = vi.fn()
  const view = render(<EditableText value="Lucía Ferrer" ariaLabel="Cambiar el nombre" onSave={onSave} {...props} />, { wrapper: TooltipProvider })
  return { onSave, ...view }
}
const field = () => screen.queryByRole("textbox", { name: "Cambiar el nombre" }) as HTMLInputElement
const open = () => fireEvent.click(screen.getByRole("button"))
const write = (text: string) => fireEvent.change(field(), { target: { value: text } })
const press = (key: string) => fireEvent.keyDown(field(), { key })

describe("EditableText", () => {
  it("sin `onSave`, solo se lee", () => {
    setup({ onSave: undefined })
    expect(screen.getByText("Lucía Ferrer")).toBeTruthy()
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("el botón se llama como el dato y dice qué cambia; vacío, dice qué falta", () => {
    const { rerender } = setup()
    expect(screen.getByRole("button", { name: "Lucía Ferrer", description: "Cambiar el nombre" })).toBeTruthy()
    rerender(<EditableText value={null} ariaLabel="Cambiar el nombre" onSave={() => {}} />)
    expect(screen.getByRole("button", { name: "Cambiar el nombre" }).textContent).toBe("—")
  })

  it("al pulsarlo se escribe ahí mismo; Intro lo guarda y devuelve el foco", async () => {
    const { onSave } = setup()
    open()
    expect(document.activeElement).toBe(field())
    expect([field().selectionStart, field().selectionEnd]).toEqual([0, 12])
    write(" Lucía Soler ")
    // No manda el formulario en el que esté.
    expect(press("Enter")).toBe(false)
    expect(onSave).toHaveBeenCalledWith("Lucía Soler")
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button")))
  })

  it("se guarda también al salir del campo, y sin cambios no se guarda nada", async () => {
    const { onSave } = setup()
    open()
    act(() => field().blur())
    expect(onSave).not.toHaveBeenCalled()
    await waitFor(() => expect(field()).toBeNull())
    open()
    write("Lucía Soler")
    act(() => field().blur())
    expect(onSave).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(field()).toBeNull())
    expect(document.activeElement).toBe(document.body)
  })

  it("al ir a otra ventana, el navegador también avisa de que se sale: lo que se escribe se queda", () => {
    const { onSave } = setup()
    open()
    write("Lucía So")
    fireEvent.blur(field())
    expect(onSave).not.toHaveBeenCalled()
    expect(field().value).toBe("Lucía So")
  })

  it("Escape lo deja como estaba, sin cerrar la ventana en la que esté", () => {
    const { onSave } = setup()
    open()
    write("Otra")
    expect(press("Escape")).toBe(false)
    expect(onSave).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Lucía Ferrer" }))
  })

  it("vacío guarda `null`; si hace falta, se queda el que había", async () => {
    const { onSave, unmount } = setup()
    open()
    write("  ")
    press("Enter")
    expect(onSave).toHaveBeenCalledWith(null)
    await waitFor(() => expect(field()).toBeNull())
    unmount()
    const again = setup({ required: true })
    open()
    write("")
    press("Enter")
    expect(again.onSave).not.toHaveBeenCalled()
    expect(field()).toBeNull()
  })

  it("si falla, dice por qué y deja lo escrito para corregirlo", async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error("Ya hay otro contacto con ese nombre")).mockRejectedValueOnce(undefined).mockResolvedValue(undefined)
    setup({ onSave })
    open()
    write("Marc Vidal")
    press("Enter")
    expect((await screen.findByRole("alert")).textContent).toBe("Ya hay otro contacto con ese nombre")
    expect([field().value, field().getAttribute("aria-invalid")]).toEqual(["Marc Vidal", "true"])
    expect(document.getElementById(field().getAttribute("aria-describedby")!)).toBe(screen.getByRole("alert"))
    // Salir sin haberlo corregido no lo intenta otra vez.
    act(() => field().blur())
    expect(onSave).toHaveBeenCalledTimes(1)
    write("Marc V.")
    expect(screen.queryByRole("alert")).toBeNull()
    press("Enter")
    expect((await screen.findByRole("alert")).textContent).toBe("No se ha podido guardar. Vuelve a intentarlo.")
    press("Enter")
    await waitFor(() => expect(field()).toBeNull())
  })

  it("un número se escribe con sus puntos y su coma, también si el navegador está en inglés", async () => {
    const { onSave } = setup({ value: "1250.5", type: "number", ariaLabel: "Cambiar el nombre", children: "1.250,50 €" })
    open()
    expect([field().value, field().getAttribute("inputmode")]).toEqual(["1.250,5", "decimal"])
    write("1250,50")
    press("Enter")
    expect(onSave).not.toHaveBeenCalled()
    await waitFor(() => expect(field()).toBeNull())
    open()
    write("1.250")
    write("1.25")
    expect(field().value).toBe("125")
    write("mil")
    press("Enter")
    expect((await screen.findByRole("alert")).textContent).toBe("Escribe un número, como 1250,50.")
    write("990,5")
    press("Enter")
    expect(onSave).toHaveBeenCalledWith("990.5")
  })

  it("si el dato ya lleva a otro sitio, lo cambia un lápiz a su lado", () => {
    setup({ value: "600111222", pencil: true, children: <DataLink href="tel:600111222">600 111 222</DataLink> })
    expect(screen.getByRole("link").closest("button")).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Cambiar el nombre" }))
    expect(field().value).toBe("600111222")
  })

  it("dentro de una fila que se pulsa, no la pulsa", () => {
    const onClick = vi.fn()
    render(<div onClick={onClick}><EditableText value="Lucía" ariaLabel="Cambiar el nombre" onSave={() => {}} /></div>)
    open()
    fireEvent.click(field())
    expect(onClick).not.toHaveBeenCalled()
  })
})
