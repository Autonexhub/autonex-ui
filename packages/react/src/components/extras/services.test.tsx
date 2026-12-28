import { useState } from "react"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { ServicePriceEditor, ServiceReviewBadges } from "./services"
import { priceKey } from "./service-prices"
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

describe("ServicePriceEditor", () => {
  const onChangePrice = vi.fn()
  afterEach(() => onChangePrice.mockClear())

  function Editor({ start = "" }: { start?: string }) {
    const [value, setValue] = useState(start)
    return (
      <ServicePriceEditor
        locations={[{ id: 1, name: "Serrano" }]}
        columns={[{ id: 1, name: "General" }]}
        sePresta={new Map([[1, true]])}
        inputs={new Map([[priceKey(1, 1), value]])}
        basePrice={50}
        defaultTariffId={1}
        currency="EUR"
        onToggleLocation={() => {}}
        onChangePrice={(location, tariff, next) => {
          onChangePrice(location, tariff, next)
          setValue(next)
        }}
      />
    )
  }
  const field = () => screen.getByRole("textbox") as HTMLInputElement
  const write = (value: string) => fireEvent.change(field(), { target: { value } })

  it("entiende la coma con el navegador en cualquier idioma: 48,5 son 48,5 € y no 485", () => {
    render(<Editor />)
    write("48,")
    expect(field().value).toBe("48,")
    write("48,5")
    expect(onChangePrice).toHaveBeenLastCalledWith(1, 1, "48.5")
    expect(field().value).toBe("48,5")
    fireEvent.blur(field())
    expect(field().value).toBe("48,50")
  })

  it("enseña el que ya tiene, y vacío hereda", () => {
    render(<Editor start="1250.5" />)
    expect(field().value).toBe("1.250,50")
    write("")
    expect(onChangePrice).toHaveBeenLastCalledWith(1, 1, "")
    expect([field().value, field().getAttribute("aria-invalid")]).toEqual(["", null])
  })

  it("al quitar una cifra, los puntos de los miles se recolocan: «1.250» no pasa a 1,25 €", () => {
    render(<Editor start="1250" />)
    write("1.25")
    expect(field().value).toBe("125")
    expect(onChangePrice).toHaveBeenLastCalledWith(1, 1, "125")
  })

  it("no deja escribir letras, y lo que no es un precio sale en rojo", () => {
    render(<Editor />)
    write("4a8")
    expect(field().value).toBe("48")
    write("48,5,3")
    expect(field().getAttribute("aria-invalid")).toBe("true")
  })
})
