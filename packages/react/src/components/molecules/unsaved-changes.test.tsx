import { useState } from "react"
import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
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
})
