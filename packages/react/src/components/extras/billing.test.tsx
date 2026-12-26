import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { BillingStatusBadge, billingState, billingStatusDetail } from "./billing"

afterEach(cleanup)

describe("estados de una factura", () => {
  it("reduce los diez de la API a seis", () => {
    const statuses = [
      "draft", "issuing", "issued", "payment_pending", "awaiting_transfer", "paid", "failed", "disputed", "refunded", "cancelled",
    ] as const
    expect(statuses.map((status) => billingState({ status }))).toEqual([
      "review", "pending", "pending", "pending", "pending", "paid", "problem", "problem", "refunded", "cancelled",
    ])
  })

  it("un bloqueo es un problema, menos el importe por debajo del mínimo", () => {
    expect(billingState({ status: "draft", blocked: "no_mandate" })).toBe("problem")
    expect(billingState({ status: "draft", blocked: "below_minimum" })).toBe("review")
  })

  it("el cliente no ve ni la revisión ni los bloqueos", () => {
    const input = { status: "draft", blocked: "total_mismatch", audience: "client" } as const
    expect(billingState(input)).toBe("pending")
    expect(billingStatusDetail(input)).toBeNull()
  })

  it("el motivo sale como texto junto a la etiqueta, y se puede quitar", () => {
    const { rerender } = render(<BillingStatusBadge status="issued" blocked="no_contact" />)
    expect(screen.getByText("Con problema")).toBeTruthy()
    expect(screen.getByText("Falta enlazar el contacto de Holded")).toBeTruthy()
    rerender(<BillingStatusBadge status="issued" blocked="no_contact" detail="none" />)
    expect(screen.queryByText("Falta enlazar el contacto de Holded")).toBeNull()
  })
})
