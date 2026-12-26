import { createEvent, fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { SidebarProvider } from "../ui/sidebar"
import { TooltipProvider } from "../ui/tooltip"
import { RichTextEditor } from "./rich-text-editor"

const editor = (onOpenChange?: (open: boolean) => void) => {
  render(
    <TooltipProvider>
      <SidebarProvider onOpenChange={onOpenChange}>
        <RichTextEditor value="**Hola**" onChange={() => {}} aria-label="Descripción" />
      </SidebarProvider>
    </TooltipProvider>,
  )
  return screen.getByRole("textbox", { name: "Descripción" })
}

describe("RichTextEditor", () => {
  it("con Ctrl+B pone la negrita, no pliega la barra lateral", () => {
    const onOpenChange = vi.fn()
    const box = editor(onOpenChange)
    const bold = createEvent.keyDown(box, { key: "b", ctrlKey: true })
    fireEvent(box, bold)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(bold.defaultPrevented).toBe(false)
    fireEvent.keyDown(document.body, { key: "b", ctrlKey: true })
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })

  it("enseña el Markdown ya con formato y cada botón dice lo que hace", () => {
    const box = editor()
    expect(box.querySelector("strong")?.textContent).toBe("Hola")
    for (const name of ["Negrita", "Cursiva", "Encabezado 2", "Lista", "Cita", "Enlace", "Deshacer"]) {
      expect(screen.getByRole("button", { name })).toBeTruthy()
    }
  })
})
