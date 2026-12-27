import { describe, expect, it } from "vitest"
import { tooltipContent } from "./tooltip"

describe("tooltipContent", () => {
  it("escribe el título, una fila por serie y la nota", () => {
    const el = tooltipContent({
      title: "Lunes",
      rows: [
        { label: "Teléfono", value: "45", color: "var(--chart-1)" },
        { label: "Total", value: "79", strong: true },
      ],
      note: "Clic para ver el detalle",
    })
    expect([...el.querySelectorAll("[data-row]")].map((r) => [...r.children].map((c) => c.textContent).filter(Boolean))).toEqual([
      ["Teléfono", "45"],
      ["Total", "79"],
    ])
    expect(el.textContent).toContain("Lunes")
    expect(el.textContent).toContain("Clic para ver el detalle")
  })
  it("un nombre que trae HTML se lee como texto", () => {
    const el = tooltipContent({ title: "<img src=x onerror=alert(1)>", rows: [{ label: "<b>Web</b>", value: "3" }] })
    expect(el.querySelector("img, b")).toBeNull()
    expect(el.textContent).toContain("<b>Web</b>")
  })
})
