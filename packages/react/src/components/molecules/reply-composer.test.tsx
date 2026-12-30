import { useState } from "react"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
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
const picker = () => screen.getByRole("combobox")
const choose = (name: RegExp) => {
  fireEvent.click(picker())
  fireEvent.click(screen.getByRole("option", { name }))
}
/** Lo que dice al lado del selector, que el campo también lleva para quien no ve la pantalla. */
const reader = () => document.getElementById(box().getAttribute("aria-describedby") ?? "")?.textContent

describe("ReplyComposer", () => {
  it("de respuesta pasa a nota sin perder lo escrito, y se ve que es otra cosa", () => {
    const { container } = render(<Box text="Viene con su hija" />)
    expect(screen.getByRole("textbox", { name: "Respuesta" })).toBeTruthy()
    expect(screen.getByRole("button", { name: "Enviar" })).toBeTruthy()

    choose(/^Nota/)
    expect((screen.getByRole("textbox", { name: "Nota" }) as HTMLTextAreaElement).value).toBe("Viene con su hija")
    expect(screen.getByRole("button", { name: "Añadir nota" })).toBeTruthy()
    expect(container.querySelector("[data-mode=note]")).toBeTruthy()
  })

  it("al elegir el modo, el cursor va a la caja", async () => {
    render(<Box />)
    choose(/^Nota/)
    await waitFor(() => expect(document.activeElement).toBe(box()))
  })

  it("si el menú se cierra sin elegir, el foco vuelve a su botón, también después de haber elegido", async () => {
    render(<Box />)
    choose(/^Nota/)
    await waitFor(() => expect(document.activeElement).toBe(box()))
    fireEvent.click(picker())
    fireEvent.keyDown(screen.getByRole("option", { name: /^Nota/ }), { key: "Escape" })
    await waitFor(() => expect(document.activeElement).toBe(picker()))
  })

  it("elegir el modo que ya está no cambia nada", async () => {
    const onModeChange = vi.fn()
    render(<Box onModeChange={onModeChange} />)
    choose(/^Responder/)
    expect(onModeChange).not.toHaveBeenCalled()
    await waitFor(() => expect(picker().getAttribute("aria-label")).toBe("Qué escribes: Responder"))
  })

  it("sin otro modo, como en una llamada, solo se puede dejar una nota", () => {
    render(<ReplyComposer mode="note" value="" onValueChange={() => undefined} onSend={() => undefined} />)
    expect(screen.queryByRole("combobox")).toBeNull()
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

  it("dice a quién le llega y por dónde, y la caja, a quién se escribe", () => {
    render(<Box to={{ name: "Anna Puig", channel: "whatsapp", from: "93 123 45 67" }} />)
    expect(reader()).toBe("a Anna Puig por WhatsApp desde el 93 123 45 67")
    expect(box().placeholder).toBe("Escribe a Anna…")

    choose(/^Nota/)
    expect(reader()).toBe("Solo la ve el equipo")
    expect(box().placeholder).toBe("Escribe una nota…")
  })

  it("sin nombre, al cliente", () => {
    render(<Box to={{ name: " ", channel: "whatsapp" }} />)
    expect(reader()).toBe("al cliente por WhatsApp ")
    expect(box().placeholder).toBe("Escribe al cliente…")
  })

  it("con otra cosa que decir, `hint`", () => {
    render(<Box hint="Le llega a todo el grupo" />)
    expect(reader()).toBe("Le llega a todo el grupo")
  })

  it("si no hay a quién responder, «Responder» sale apagado con su motivo", () => {
    render(<Box start="note" noReply="No tiene teléfono" />)
    fireEvent.click(picker())
    const reply = screen.getByRole("option", { name: /^Responder/ })
    expect(reply.textContent).toContain("No tiene teléfono")
    expect(reply.getAttribute("aria-disabled")).toBe("true")
  })

  it("si ahora no se puede responder, dice por qué, y la nota sigue a mano", async () => {
    render(<Box blocked={<p>Han pasado 24 horas</p>} tools={<button>Sugerir con IA</button>} />)
    expect(screen.getByText("Han pasado 24 horas")).toBeTruthy()
    expect(screen.queryByRole("textbox")).toBeNull()

    choose(/^Nota/)
    expect(screen.queryByText("Han pasado 24 horas")).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(box()))
  })

  it("las ayudas para responder no salen en una nota", () => {
    render(<Box tools={<button>Sugerir con IA</button>} />)
    expect(screen.getByRole("button", { name: "Sugerir con IA" })).toBeTruthy()
    choose(/^Nota/)
    expect(screen.queryByRole("button", { name: "Sugerir con IA" })).toBeNull()
  })
})
