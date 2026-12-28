import { useState } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { Sheet, SheetContent, SheetTitle } from "../ui/sheet"
import { useUnsavedChanges, type UnsavedChangesLabels } from "./unsaved-changes"

function Form({ onClose, labels }: { onClose: () => void; labels?: Partial<UnsavedChangesLabels> }) {
  const [text, setText] = useState("")
  const { tryClose, question } = useUnsavedChanges(text !== "", onClose, labels)
  return (
    <>
      <Sheet open onOpenChange={(open) => !open && tryClose()} modal={false}>
        <SheetContent inline aria-describedby={undefined}>
          <SheetTitle>Nuevo contacto</SheetTitle>
          <input aria-label="Nombre" value={text} onChange={(e) => setText(e.target.value)} />
        </SheetContent>
      </Sheet>
      {question}
    </>
  )
}

const write = () => fireEvent.change(screen.getByRole("textbox", { name: "Nombre" }), { target: { value: "Marta" } })
const leave = () => fireEvent.click(screen.getByRole("button", { name: "Cerrar" }))

describe("useUnsavedChanges", () => {
  it("sin nada escrito, cierra sin preguntar", () => {
    const onClose = vi.fn()
    render(<Form onClose={onClose} />)
    leave()
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("con algo escrito pregunta, y «Seguir aquí» lo deja como estaba", () => {
    const onClose = vi.fn()
    render(<Form onClose={onClose} />)
    write()
    leave()
    expect(screen.getByRole("alertdialog", { name: "¿Salir sin guardar?" })).toBeTruthy()
    fireEvent.click(screen.getByRole("button", { name: "Seguir aquí" }))
    expect(screen.queryByRole("alertdialog")).toBeNull()
    expect(onClose).not.toHaveBeenCalled()
    expect((screen.getByRole("textbox", { name: "Nombre" }) as HTMLInputElement).value).toBe("Marta")
  })

  it("«Salir sin guardar» cierra una sola vez", () => {
    const onClose = vi.fn()
    render(<Form onClose={onClose} />)
    write()
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Nombre" }), { key: "Escape" })
    fireEvent.click(screen.getByRole("button", { name: "Salir sin guardar" }))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("alertdialog")).toBeNull()
  })

  it("sus textos se cambian", () => {
    render(<Form onClose={() => {}} labels={{ title: "Sortir sense desar?", leave: "Sortir" }} />)
    write()
    leave()
    expect(screen.getByRole("alertdialog", { name: "Sortir sense desar?" }).textContent).toContain("Seguir aquí")
    expect(screen.getByRole("button", { name: "Sortir" })).toBeTruthy()
  })

  it("«Seguir aquí» deja el cursor en el campo en el que se escribía, aunque se haya pulsado otra cosa", async () => {
    render(<Form onClose={() => {}} />)
    const field = screen.getByRole("textbox", { name: "Nombre" })
    act(() => field.focus())
    write()
    act(() => screen.getByRole("button", { name: "Cerrar" }).focus())
    leave()
    fireEvent.click(screen.getByRole("button", { name: "Seguir aquí" }))
    await waitFor(() => expect(document.activeElement).toBe(field))
  })
})

describe("useUnsavedChanges, con la página al lado del panel", () => {
  const pressed = vi.fn()
  const closed = vi.fn()
  afterEach(() => vi.clearAllMocks())

  function Beside({ holdPage, onNext }: { holdPage?: boolean; onNext?: () => void }) {
    const [text, setText] = useState("")
    const [open, setOpen] = useState(true)
    const close = () => { closed(); setText(""); setOpen(false) }
    const { asking, tryClose, leave, question } = useUnsavedChanges(text !== "", close, undefined, { holdPage })
    return (
      <>
        <input type="search" aria-label="Buscar" />
        <button type="button" onClick={() => pressed("fila")}>Luis Gil</button>
        <button type="button" role="tab" aria-selected={false} onMouseDown={() => pressed("pestaña")}>Actividad</button>
        <div data-preview><button type="button" onClick={() => pressed("vista previa")}>Ver en el móvil</button></div>
        <Sheet open={open} onOpenChange={(next) => !next && tryClose()} modal={false}>
          <SheetContent inline aria-describedby={undefined} onInteractOutside={(e) => asking && e.preventDefault()}>
            <SheetTitle>Nuevo contacto</SheetTitle>
            <input aria-label="Nombre" value={text} onChange={(e) => setText(e.target.value)} />
            <a href="#otra" onClick={(e) => { e.preventDefault(); pressed("enlace") }}>Ver el otro contacto</a>
            <a href="https://ejemplo.com" target="_blank" rel="noreferrer" onClick={(e) => { e.preventDefault(); pressed("fuera") }}>Ayuda</a>
            <button type="button" onClick={() => leave(onNext!)}>Siguiente</button>
          </SheetContent>
        </Sheet>
        {question}
      </>
    )
  }
  const press = (el: HTMLElement) => {
    fireEvent.pointerDown(el)
    fireEvent.mouseDown(el)
    fireEvent.click(el)
  }
  const named = (role: string, name: string) => screen.getByRole(role, { name })
  const asks = () => screen.queryByRole("alertdialog") !== null

  it("sin nada escrito, la página funciona como siempre", () => {
    render(<Beside />)
    press(named("tab", "Actividad"))
    press(named("button", "Luis Gil"))
    expect(pressed.mock.calls).toEqual([["pestaña"], ["fila"]])
    expect(asks()).toBe(false)
  })

  it.each([["button", "Luis Gil"], ["tab", "Actividad"]])("con algo escrito, pulsar en la página solo pregunta (%s)", (role, name) => {
    render(<Beside />)
    write()
    press(named(role, name))
    expect(pressed).not.toHaveBeenCalled()
    expect(asks()).toBe(true)
    fireEvent.click(named("button", "Salir sin guardar"))
    expect(closed).toHaveBeenCalledTimes(1)
    expect(pressed).not.toHaveBeenCalled()
  })

  it("«Seguir aquí» vuelve al campo del panel, y no al buscador de la página", async () => {
    render(<Beside />)
    act(() => named("textbox", "Nombre").focus())
    write()
    const search = screen.getByRole("searchbox", { name: "Buscar" })
    act(() => search.focus())
    press(search)
    fireEvent.click(named("button", "Seguir aquí"))
    await waitFor(() => expect(document.activeElement).toBe(named("textbox", "Nombre")))
  })

  it("un enlace del panel a otra página pregunta, y se sigue al salir", () => {
    render(<Beside />)
    write()
    press(named("link", "Ver el otro contacto"))
    expect([asks(), pressed.mock.calls]).toEqual([true, []])
    fireEvent.click(named("button", "Salir sin guardar"))
    expect(pressed.mock.calls).toEqual([["enlace"]])
  })

  it("lo que no se lleva lo escrito no pregunta: otra pestaña del navegador y lo que se mira mientras se rellena", () => {
    render(<Beside />)
    write()
    press(named("link", "Ayuda"))
    fireEvent.click(named("link", "Ver el otro contacto"), { metaKey: true })
    fireEvent.click(named("button", "Ver en el móvil"))
    expect(pressed.mock.calls).toEqual([["fuera"], ["enlace"], ["vista previa"]])
    expect(asks()).toBe(false)
  })

  it("con `holdPage: false` no la para", () => {
    render(<Beside holdPage={false} />)
    write()
    fireEvent.click(named("button", "Luis Gil"))
    expect(pressed.mock.calls).toEqual([["fila"]])
  })

  it("`leave` pregunta lo mismo antes de otra cosa que se lleva lo escrito", () => {
    const onNext = vi.fn()
    render(<Beside onNext={onNext} />)
    write()
    fireEvent.click(named("button", "Siguiente"))
    expect(onNext).not.toHaveBeenCalled()
    fireEvent.click(named("button", "Salir sin guardar"))
    expect(onNext).toHaveBeenCalledTimes(1)
    expect(closed).not.toHaveBeenCalled()
  })

  it("al pasar al siguiente, el foco se queda en su botón y no vuelve al campo", async () => {
    render(<Beside onNext={() => {}} />)
    act(() => named("textbox", "Nombre").focus())
    write()
    act(() => named("button", "Siguiente").focus())
    fireEvent.click(named("button", "Siguiente"))
    await waitFor(() => expect(document.activeElement).toBe(named("button", "Seguir aquí")))
    fireEvent.click(named("button", "Salir sin guardar"))
    await waitFor(() => expect(document.activeElement).toBe(named("button", "Siguiente")))
  })
})
