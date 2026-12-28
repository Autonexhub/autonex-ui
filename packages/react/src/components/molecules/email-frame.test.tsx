import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { EmailFrame } from "./email-frame"

/** happy-dom no carga lo que hay dentro de un `iframe`: se le pone el documento y se avisa de que ha llegado. */
function arrive(frame: HTMLIFrameElement, html: string, size: { height: number; width: number; room: number }) {
  const doc = document.implementation.createHTMLDocument()
  doc.body.innerHTML = html
  const measures = { offsetHeight: size.height, scrollWidth: size.width, clientWidth: size.room }
  for (const [name, value] of Object.entries(measures)) Object.defineProperty(doc.documentElement, name, { value })
  Object.defineProperty(frame, "contentDocument", { value: doc })
  fireEvent.load(frame)
  return doc
}

describe("EmailFrame", () => {
  it("no deja que el correo ejecute nada, y en claro también con la app en oscuro", () => {
    render(<EmailFrame html="<p>Hola</p>" title="Contenido del correo" />)
    const frame = screen.getByTitle<HTMLIFrameElement>("Contenido del correo")
    expect(frame.getAttribute("srcdoc")).toBe("<p>Hola</p>")
    expect(frame.getAttribute("sandbox")).not.toContain("allow-scripts")
    expect(frame.style.colorScheme).toBe("light")
  })

  it("mide lo que mide el correo, lo reduce si no cabe y abre sus enlaces fuera", () => {
    const onLoad = vi.fn()
    render(<EmailFrame html="" title="Correo" onLoad={onLoad} />)
    const frame = screen.getByTitle<HTMLIFrameElement>("Correo")
    const doc = arrive(frame, '<a href="https://example.com">Ver</a>', { height: 720, width: 600, room: 450 })
    expect(frame.style.height).toBe("720px")
    expect(doc.body.style.zoom).toBe("0.75")
    expect(doc.querySelector("base")!.target).toBe("_blank")
    expect(onLoad).toHaveBeenCalledOnce()
  })

  it("con `height`, el alto es ese y se desplaza por dentro", () => {
    render(<EmailFrame html="" title="Correo" height={400} />)
    const frame = screen.getByTitle<HTMLIFrameElement>("Correo")
    const doc = arrive(frame, "", { height: 720, width: 300, room: 450 })
    expect(frame.style.height).toBe("400px")
    expect(doc.body.style.zoom).toBe("1")
  })
})
