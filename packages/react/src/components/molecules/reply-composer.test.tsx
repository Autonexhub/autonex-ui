import { useState } from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ReplyComposer, type ReplyComposerProps, type ReplyMode } from "./reply-composer"

afterEach(cleanup)

/** Lo que haría una pantalla: guardar lo escrito y el modo. */
function Box({ start = "reply", text = "", ...props }: Partial<ReplyComposerProps> & { start?: ReplyMode; text?: string }) {
  const [value, setValue] = useState(text)
  const [mode, setMode] = useState(start)
  return <ReplyComposer value={value} onValueChange={setValue} mode={mode} onModeChange={setMode} onSend={() => undefined} {...props} />
}
const box = () => screen.getByRole("textbox") as HTMLTextAreaElement

describe("ReplyComposer", () => {
  it("de respuesta pasa a nota sin perder lo escrito, y se ve que es otra cosa", () => {
    const { container } = render(<Box text="Viene con su hija" />)
    expect(screen.getByRole("textbox", { name: "Respuesta" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Enviar" })).toBeTruthy()

    fireEvent.click(screen.getByRole("radio", { name: "Nota" }))
    expect((screen.getByRole("textbox", { name: "Nota" }) as HTMLTextAreaElement).value).toBe("Viene con su hija")
    expect(screen.getByRole("button", { name: "Añadir nota" })).toBeTruthy()
    expect(container.querySelector("[data-mode=note]")).toBeTruthy()
  })

  it("al elegir el modo, el cursor va a la caja", () => {
    render(<Box />)
    fireEvent.click(screen.getByRole("radio", { name: "Nota" }))
    expect(document.activeElement).toBe(box())
  })

  it("pulsar el modo que ya está no lo quita", () => {
    render(<Box />)
    fireEvent.click(screen.getByRole("radio", { name: "Responder" }))
    expect(screen.getByRole("radio", { name: "Responder" }).getAttribute("aria-checked")).toBe("true")
  })

  it("sin otro modo, como en una llamada, solo se puede dejar una nota", () => {
    render(<ReplyComposer mode="note" value="" onValueChange={() => undefined} onSend={() => undefined} />)
    expect(screen.queryByRole("radio")).toBeNull()
    expect(screen.getByRole("textbox", { name: "Nota" })).toBeTruthy()
    expect(screen.getByText("Solo la ve el equipo")).toBeTruthy()
  })

  it("Enter manda lo escrito, sin espacios de más y con su modo; con Mayúsculas salta de línea", () => {
    const onSend = vi.fn()
    render(<Box text="  Nos vemos el jueves " onSend={onSend} />)
    fireEvent.keyDown(box(), { key: "Enter", shiftKey: true })
    expect(onSend).not.toHaveBeenCalled()
    fireEvent.keyDown(box(), { key: "Enter" })
    expect(onSend).toHaveBeenCalledWith("Nos vemos el jueves", "reply")
  })

  it("después de mandar con el botón, se sigue escribiendo", () => {
    render(<Box text="Hola" />)
    fireEvent.click(screen.getByRole("button", { name: "Enviar" }))
    expect(document.activeElement).toBe(box())
  })

  it("no manda nada si está vacía ni mientras manda lo anterior", () => {
    const onSend = vi.fn()
    const { rerender } = render(<Box text="   " onSend={onSend} />)
    fireEvent.keyDown(box(), { key: "Enter" })
    expect((screen.getByRole("button", { name: "Enviar" }) as HTMLButtonElement).disabled).toBe(true)

    rerender(<Box key="otra" text="Hola" onSend={onSend} sending />)
    fireEvent.keyDown(box(), { key: "Enter" })
    expect((screen.getByRole("button", { name: "Enviando…" }) as HTMLButtonElement).disabled).toBe(true)
    expect(onSend).not.toHaveBeenCalled()
  })

  it("dice a quién le llega, y el campo lo lleva para quien no ve la pantalla", () => {
    render(<Box hint="Le llega a Anna por WhatsApp" />)
    const id = box().getAttribute("aria-describedby")
    expect(document.getElementById(id ?? "")?.textContent).toBe("Le llega a Anna por WhatsApp")

    fireEvent.click(screen.getByRole("radio", { name: "Nota" }))
    expect(document.getElementById(box().getAttribute("aria-describedby") ?? "")?.textContent).toBe("Solo la ve el equipo")
  })

  it("si ahora no se puede responder, dice por qué, y la nota sigue a mano", () => {
    render(<Box blocked={<p>Han pasado 24 horas</p>} tools={<button>Sugerir con IA</button>} />)
    expect(screen.getByText("Han pasado 24 horas")).toBeTruthy()
    expect(screen.queryByRole("textbox")).toBeNull()

    fireEvent.click(screen.getByRole("radio", { name: "Nota" }))
    expect(screen.queryByText("Han pasado 24 horas")).toBeNull()
    expect(document.activeElement).toBe(box())
  })

  it("las ayudas para responder no salen en una nota", () => {
    render(<Box tools={<button>Sugerir con IA</button>} />)
    expect(screen.getByRole("button", { name: "Sugerir con IA" })).toBeTruthy()
    fireEvent.click(screen.getByRole("radio", { name: "Nota" }))
    expect(screen.queryByRole("button", { name: "Sugerir con IA" })).toBeNull()
  })
})
