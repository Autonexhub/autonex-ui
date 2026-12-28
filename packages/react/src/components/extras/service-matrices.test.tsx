import { cleanup, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { FamilyServiceMatrix, ServicePriceMatrix } from "./service-matrices"
import type { ServicePriceRecord } from "./service-prices"

afterEach(cleanup)

const clean = (s: string | null | undefined) => (s ?? "").replace(/[\u00a0\u202f]/g, " ")
const services = [
  { id: 1, name: "Masaje relajante", family_id: 1, is_active: true, price: 45 },
  { id: 2, name: "Masaje deportivo", family_id: 1, is_active: false, price: 50 },
  { id: 3, name: "Bono", family_id: null, is_active: true, price: null },
]
const families = [{ id: 1, name: "Masajes" }]
const row = (name: string | RegExp) => screen.getByRole("rowheader", { name }).closest("tr") as HTMLElement

describe("FamilyServiceMatrix", () => {
  const workers = [{ id: 7, name: "Ana" }, { id: 8, name: "Luis" }]
  const setup = (collapsed = new Set<number>()) => {
    const on = { onToggleFamily: vi.fn(), onChange: vi.fn(), onChangeMany: vi.fn() }
    render(<FamilyServiceMatrix workers={workers} services={services} families={families} value={new Map([["7|1", true]])} defaultEnabled={false} collapsed={collapsed} {...on} />)
    return on
  }

  it("cada familia es una fila que se pliega y enciende o apaga todos sus servicios", () => {
    const on = setup()
    fireEvent.click(screen.getByRole("button", { name: /Masajes/, expanded: true }))
    expect(on.onToggleFamily).toHaveBeenCalledWith(1)
    const all = screen.getByRole("checkbox", { name: /toda la familia Masajes/ })
    expect(all.getAttribute("aria-checked")).toBe("mixed")
    fireEvent.click(all)
    expect(on.onChangeMany.mock.calls[0][0]).toHaveLength(4)
  })

  it("cada servicio tiene una casilla por persona", () => {
    const on = setup()
    const boxes = within(row("Masaje relajante")).getAllByRole("checkbox")
    expect(boxes.map((b) => b.getAttribute("aria-checked"))).toEqual(["true", "false"])
    fireEvent.click(boxes[1])
    expect(on.onChange).toHaveBeenCalledWith(8, 1, true)
  })

  it("plegada no enseña sus servicios", () => {
    setup(new Set([1]))
    expect(screen.queryByText("Masaje relajante")).toBeNull()
    expect(screen.getByText("Bono")).toBeTruthy()
  })
})

describe("ServicePriceMatrix", () => {
  const price = (p: Partial<ServicePriceRecord>): ServicePriceRecord => ({ service_id: 1, location_id: 1, tariff_id: 1, price: 45, ...p }) as ServicePriceRecord
  const prices = [price({}), price({ location_id: 2 }), price({ location_id: 3, price: 60 }), price({ service_id: 2, price: 0 })]
  const locations = [{ id: 1, name: "Retiro" }, { id: 2, name: "Chamberí" }, { id: 3, name: "Serrano" }]
  const setup = (props: Partial<Parameters<typeof ServicePriceMatrix>[0]> = {}) => {
    const onEditPrice = vi.fn()
    render(
      <ServicePriceMatrix
        services={services}
        families={families}
        locations={locations}
        tariffs={[{ id: 1, name: "General", is_default: true }]}
        prices={prices}
        collapsed={new Set()}
        onToggleFamily={vi.fn()}
        onEditPrice={onEditPrice}
        {...props}
      />,
    )
    return onEditPrice
  }

  it("los importes salen en euros y en español", () => {
    setup()
    const cells = within(row("Masaje relajante")).getAllByRole("button").map((b) => clean(b.textContent))
    expect(cells).toEqual(["45,00 €", "45,00 €", "60,00 €"])
  })

  it("un precio que se aparta de los demás explica por qué antes de cambiarlo", () => {
    setup()
    fireEvent.click(within(row("Masaje relajante")).getByRole("button", { name: /Serrano/ }))
    expect(clean(document.body.textContent)).toContain("Los demás centros cobran 45,00 €.")
    expect(screen.getByRole("button", { name: "Cambiar precio" })).toBeTruthy()
  })

  it("los demás se editan en la propia celda y guardan al pulsar Intro", () => {
    const onEditPrice = setup()
    fireEvent.click(within(row("Masaje relajante")).getByRole("button", { name: /Retiro/ }))
    const input = screen.getByRole("textbox")
    fireEvent.change(input, { target: { value: "48,50" } })
    fireEvent.keyDown(input, { key: "Enter" })
    expect(onEditPrice).toHaveBeenCalledWith({ serviceId: 1, locationId: 1, tariffId: 1, price: 48.5 })
  })

  it("al quitar una cifra, los puntos de los miles se recolocan: «1.250» no pasa a 1,25 €", () => {
    const onEditPrice = setup()
    fireEvent.click(within(row("Masaje relajante")).getByRole("button", { name: /Retiro/ }))
    const input = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.change(input, { target: { value: "1250" } })
    expect(input.value).toBe("1.250")
    fireEvent.change(input, { target: { value: "1.25" } })
    fireEvent.keyDown(input, { key: "Enter" })
    expect(onEditPrice).toHaveBeenCalledWith({ serviceId: 1, locationId: 1, tariffId: 1, price: 125 })
  })

  it("sin `onEditPrice` es de solo lectura", () => {
    setup({ onEditPrice: undefined })
    expect(within(row("Masaje relajante")).queryAllByRole("button")).toHaveLength(0)
  })
})
