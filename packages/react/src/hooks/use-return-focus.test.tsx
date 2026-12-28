import { useState, type ReactNode } from "react"
import { describe, expect, it } from "vitest"
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogTitle } from "../components/ui/alert-dialog"
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "../components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "../components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTitle } from "../components/ui/sheet"

const press = (name: string, role = "button") => {
  const el = screen.getByRole(role, { name })
  act(() => el.focus())
  fireEvent.click(el)
}
const focused = () => document.activeElement?.textContent || document.activeElement?.tagName
const escape = () => fireEvent.keyDown(document.activeElement!, { key: "Escape" })

function Opened({ children, content }: { children: (open: () => void) => ReactNode; content: "dialog" | "alert" | "sheet" | "inline" }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      {children(() => setOpen(true))}
      <button type="button">Otra fila</button>
      <Dialog open={content === "dialog" && open} onOpenChange={setOpen}>
        <DialogContent aria-describedby={undefined}><DialogTitle>Ventana</DialogTitle><input aria-label="Nombre" autoFocus /></DialogContent>
      </Dialog>
      <AlertDialog open={content === "alert" && open} onOpenChange={setOpen}>
        <AlertDialogContent aria-describedby={undefined}><AlertDialogTitle>Pregunta</AlertDialogTitle><AlertDialogCancel>Cancelar</AlertDialogCancel></AlertDialogContent>
      </AlertDialog>
      <Sheet open={(content === "sheet" || content === "inline") && open} onOpenChange={setOpen} modal={content === "sheet"}>
        <SheetContent inline={content === "inline"} aria-describedby={undefined}><SheetTitle>Panel</SheetTitle></SheetContent>
      </Sheet>
    </>
  )
}

describe("al cerrar, el foco vuelve a donde estaba", () => {
  it.each(["dialog", "alert", "sheet", "inline"] as const)("lo abierto desde el código (%s)", async (content) => {
    render(<Opened content={content}>{(open) => <button type="button" onClick={open}>Lucía Ferrer</button>}</Opened>)
    press("Lucía Ferrer")
    await waitFor(() => expect(focused()).not.toBe("Lucía Ferrer"))
    escape()
    await waitFor(() => expect(focused()).toBe("Lucía Ferrer"))
  })

  it.each(["alert", "dialog"] as const)("lo abierto desde un menú no pierde el foco cuando el menú acaba de irse, y al cerrar vuelve a su botón (%s)", async (content) => {
    render(
      <Opened content={content}>
        {(open) => (
          <DropdownMenu>
            <DropdownMenuTrigger>Acciones</DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Más</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuGroup><DropdownMenuItem onSelect={open}>Abrir</DropdownMenuItem></DropdownMenuGroup>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </Opened>,
    )
    fireEvent.keyDown(screen.getByRole("button", { name: "Acciones" }), { key: "Enter" })
    fireEvent.keyDown(await screen.findByRole("menuitem", { name: "Más" }), { key: "ArrowRight" })
    const item = await screen.findByRole("menuitem", { name: "Abrir" })
    act(() => item.focus())
    fireEvent.click(item)
    const inside = () => document.activeElement?.closest("[data-slot=dialog-content], [data-slot=alert-dialog-content]")
    await waitFor(() => expect(inside()).toBeTruthy())
    // El menú devuelve el foco a su botón un poco después de irse.
    await act(() => new Promise((done) => setTimeout(done, 50)))
    expect(inside()).toBeTruthy()
    escape()
    await waitFor(() => expect(focused()).toBe("Acciones"))
  })

  it("con su `Trigger`, a él, como siempre", async () => {
    render(<Dialog><DialogTrigger>Abrir</DialogTrigger><DialogContent aria-describedby={undefined}><DialogTitle>Ventana</DialogTitle></DialogContent></Dialog>)
    // Safari no da el foco al botón que se pulsa.
    fireEvent.click(screen.getByRole("button", { name: "Abrir" }))
    await screen.findByRole("dialog")
    escape()
    await waitFor(() => expect(focused()).toBe("Abrir"))
  })

  it("si el botón ya no está, a la ventana en la que estaba", async () => {
    function Nested() {
      const [asking, setAsking] = useState(false)
      const [done, setDone] = useState(false)
      return (
        <>
          <Dialog defaultOpen><DialogContent aria-describedby={undefined}><DialogTitle>Factura</DialogTitle>{!done && <button type="button" onClick={() => setAsking(true)}>Anular</button>}</DialogContent></Dialog>
          <AlertDialog open={asking} onOpenChange={setAsking}>
            <AlertDialogContent aria-describedby={undefined}><AlertDialogTitle>¿La anulamos?</AlertDialogTitle><AlertDialogCancel onClick={() => setDone(true)}>Sí</AlertDialogCancel></AlertDialogContent>
          </AlertDialog>
        </>
      )
    }
    render(<Nested />)
    press("Anular")
    fireEvent.click(await screen.findByRole("button", { name: "Sí" }))
    await waitFor(() => expect(document.activeElement?.getAttribute("role")).toBe("dialog"))
  })

  it("si el foco ya se ha ido a otro sitio, no se lo quita", async () => {
    render(<Opened content="inline">{(open) => <button type="button" onClick={open}>Lucía Ferrer</button>}</Opened>)
    press("Lucía Ferrer")
    await screen.findByRole("dialog")
    act(() => screen.getByRole("button", { name: "Otra fila" }).focus())
    escape()
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    await new Promise((done) => setTimeout(done, 20))
    expect(focused()).toBe("Otra fila")
  })

  it("en un panel al lado de la página, vuelve a la última fila pulsada y no a la primera", async () => {
    render(<Opened content="inline">{(open) => <button type="button" onClick={open}>Lucía Ferrer</button>}</Opened>)
    press("Lucía Ferrer")
    await screen.findByRole("dialog")
    act(() => screen.getByRole("button", { name: "Otra fila" }).focus())
    act(() => screen.getByRole("button", { name: "Cerrar" }).focus())
    escape()
    await waitFor(() => expect(focused()).toBe("Otra fila"))
  })
})
