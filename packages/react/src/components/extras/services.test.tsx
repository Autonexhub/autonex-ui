import { cleanup, render } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { ServiceReviewBadges } from "./services"
import type { ReviewIssue } from "./service-prices"

afterEach(cleanup)

const text = (issues: ReviewIssue[]) => render(<ServiceReviewBadges issues={issues} />).container.textContent

const borrador: ReviewIssue = { kind: "borrador", label: "Borrador" }
const sinPrecio: ReviewIssue = { kind: "sin-precio", label: "Sin precio en Serrano" }
const distinto: ReviewIssue = { kind: "distinto", label: "Precio distinto en Chamberí" }
const cero: ReviewIssue = { kind: "cero", label: "0 € en Retiro" }

describe("ServiceReviewBadges", () => {
  it("sin nada que revisar no pinta nada", () => {
    expect(text([])).toBe("")
  })

  it("un borrador es su estado, no un aviso", () => {
    expect(text([borrador])).toBe("Borrador")
  })

  it("los avisos son una sola etiqueta con el texto al lado, y el 0 € va primero", () => {
    expect(text([sinPrecio])).toBe("Por revisarSin precio en Serrano")
    expect(text([sinPrecio, cero])).toBe("Por revisar0 € en Retiro y 1 aviso más")
    expect(text([borrador, sinPrecio, distinto, cero])).toBe("BorradorPor revisar0 € en Retiro y 2 avisos más")
  })
})
