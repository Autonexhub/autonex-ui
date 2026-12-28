import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { TooltipProvider } from "../ui/tooltip"
import { CopyButton, type CopyButtonProps } from "./copy-button"

const writeText = vi.spyOn(navigator.clipboard, "writeText")
beforeEach(() => void writeText.mockReset().mockResolvedValue())
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const show = (props: Partial<CopyButtonProps> = {}) =>
  render(
    <TooltipProvider>
      <CopyButton value="https://reservas.ejemplo.com" label="Copiar el enlace" {...props} />
    </TooltipProvider>,
  )
const press = () => act(async () => void fireEvent.click(screen.getByRole("button")))
const balloon = () => screen.queryByRole("tooltip")?.textContent

describe("CopyButton", () => {
  it("copia el dato y lo dice en el mismo sitio, durante dos segundos", async () => {
    vi.useFakeTimers()
    show()
    expect(screen.getByRole("button", { name: "Copiar el enlace" })).toBeTruthy()
    await press()
    expect(writeText).toHaveBeenCalledWith("https://reservas.ejemplo.com")
    expect(balloon()).toBe("Copiado")
    expect(screen.getByRole("status").textContent).toBe("Copiado")
    act(() => void vi.advanceTimersByTime(2000))
    expect(screen.getByRole("status").textContent).toBe("")
  })

  it("al pasar por él, el globo dice qué copia", () => {
    show()
    fireEvent.focus(screen.getByRole("button"))
    expect(balloon()).toBe("Copiar el enlace")
  })

  it("si el navegador no deja, también lo dice", async () => {
    writeText.mockRejectedValue(new Error("NotAllowedError"))
    show()
    await press()
    expect(balloon()).toBe("No se ha podido copiar")
    expect(screen.getByRole("status").textContent).toBe("No se ha podido copiar")
  })

  it("con el texto a la vista no hay globo: cambia el propio botón", async () => {
    show({ label: undefined, children: "Copiar todo" })
    fireEvent.focus(screen.getByRole("button", { name: "Copiar todo" }))
    expect(balloon()).toBeUndefined()
    await press()
    expect(balloon()).toBeUndefined()
    expect(screen.getByRole("button", { name: "Copiado" })).toBeTruthy()
  })
})
