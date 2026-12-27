import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"
import { BillingStatusBadge, InvoiceBreakdown, MandateStatus, billingState, billingStatusDetail } from "./billing"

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

describe("InvoiceBreakdown", () => {
  it("cada línea con su porqué y, al pie, base, IVA y total", () => {
    render(
      <InvoiceBreakdown
        lines={[
          { id: 1, description: "Cuota", explanation: "Del 18 de octubre al 17 de noviembre", amount_cents: 18000 },
          { id: 2, description: "Descuento", amount_cents: -1234 },
        ]}
        subtotalCents={16766}
        taxCents={3521}
        totalCents={20287}
      />,
    )
    const rows = screen.getAllByRole("row").map((r) => Array.from(r.children).map((c) => c.textContent?.replace(/[\u00a0\u202f]/g, " ")))
    expect(rows).toEqual([
      ["CuotaDel 18 de octubre al 17 de noviembre", "180,00 €"],
      ["Descuento", "−12,34 €"],
      ["Base imponible", "167,66 €"],
      ["IVA 21 %", "35,21 €"],
      ["Total", "202,87 €"],
    ])
  })
})

describe("domiciliación", () => {
  it("una revocada es «Sin domiciliación», con el motivo en texto", () => {
    const { container, rerender } = render(<MandateStatus status="inactive" />)
    expect(container.textContent).toBe("Sin domiciliaciónRevocada")
    rerender(<MandateStatus status="none" />)
    expect(container.textContent).toBe("Sin domiciliación")
  })

  it("los últimos dígitos solo salen con la domiciliación activa", () => {
    const { container, rerender } = render(<MandateStatus status="active" last4="4821" />)
    expect(container.textContent).toBe("ActivaAcaba en 4821")
    rerender(<MandateStatus status="pending" last4="4821" />)
    expect(container.textContent).toBe("Pendiente")
    rerender(<MandateStatus status="active" last4="4821" detail="none" />)
    expect(container.textContent).toBe("Activa")
  })
})
