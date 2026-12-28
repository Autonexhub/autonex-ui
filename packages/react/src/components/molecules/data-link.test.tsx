import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { DataLink } from "./data-link"

describe("DataLink", () => {
  it("lleva a otro sitio: una dirección, una llamada o un correo", () => {
    render(<DataLink href="tel:+34600111222">600 111 222</DataLink>)
    expect(screen.getByRole("link", { name: "600 111 222" }).getAttribute("href")).toBe("tel:+34600111222")
  })

  it("con `asChild`, el enlace del router o un botón que abre algo al lado", () => {
    const onClick = vi.fn()
    render(<DataLink asChild className="truncate"><button type="button" onClick={onClick}>Llamar a Anna</button></DataLink>)
    const button = screen.getByRole("button", { name: "Llamar a Anna" })
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(button.className).toContain("hover:underline")
    expect(button.className).toContain("truncate")
  })
})
