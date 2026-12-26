import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { drawnText, sizeCharts, useCharts } from "../../test/charts"
import { AreaChart, BarChart } from "./series-chart"

const days = [
  { day: "Lun", phone: 45, web: 14 },
  { day: "Mar", phone: 1520, web: null },
]
const channels = [
  { key: "phone", label: "Teléfono" },
  { key: "web", label: "Web" },
]

useCharts()

describe("AreaChart", () => {
  it("lleva sus datos en una tabla para quien no ve el dibujo", () => {
    render(<AreaChart label="Conversaciones por canal" data={days} index="day" series={channels} />)
    const rows = within(screen.getByRole("table", { name: "Conversaciones por canal" })).getAllByRole("row")
    expect(rows.map((r) => [...r.children].map((c) => c.textContent))).toEqual([
      ["", "Teléfono", "Web"],
      ["Lun", "45", "14"],
      ["Mar", "1.520", "—"],
    ])
  })

  it("la leyenda enciende y apaga cada serie, pero nunca la última", async () => {
    const { container } = render(<AreaChart label="Conversaciones" data={days} index="day" series={channels} />)
    const lines = () => container.querySelectorAll('svg path[fill="none"][stroke-width="2"]').length
    await waitFor(() => expect(lines()).toBe(2))
    const [phone, web] = [screen.getByRole("button", { name: "Teléfono" }), screen.getByRole("button", { name: "Web" })]
    fireEvent.click(web)
    expect(web.getAttribute("aria-pressed")).toBe("false")
    await waitFor(() => expect(lines()).toBe(1))
    fireEvent.click(phone)
    expect(phone.getAttribute("aria-pressed")).toBe("true")
  })

  it("con una sola serie no hay leyenda", () => {
    render(<AreaChart label="Llamadas" data={days} index="day" series={[channels[0]]} />)
    expect(screen.queryByRole("button")).toBeNull()
  })

  it("con las flechas se recorre como con el ratón y con Intro se abre el punto", async () => {
    const onSelect = vi.fn()
    const { container } = render(<AreaChart label="Conversaciones" data={days} index="day" series={channels} onSelect={onSelect} />)
    await drawnText(container)
    const chart = screen.getByRole("img")
    const tip = () => [...container.querySelectorAll("[data-row]")].map((r) => r.textContent)
    fireEvent.keyDown(chart, { key: "ArrowRight" })
    await waitFor(() => expect(tip()).toEqual(["Teléfono45", "Web14"]))
    fireEvent.keyDown(chart, { key: "ArrowRight" })
    await waitFor(() => expect(tip()).toEqual(["Teléfono1.520"]))
    fireEvent.keyDown(chart, { key: "Enter" })
    expect(onSelect).toHaveBeenCalledWith(days[1])
  })

  it("el objetivo es una línea con su nombre", async () => {
    const { container } = render(<AreaChart label="Llamadas" data={days} index="day" series={[channels[0]]} target={{ value: 1000, label: "Objetivo 1.000" }} />)
    expect(await drawnText(container)).toContain("Objetivo 1.000")
  })
})

describe("BarChart", () => {
  const results = [
    { name: "Cita", calls: 120 },
    { name: "Información", calls: 95 },
  ]
  it("con pocas barras escribe la cifra de cada una", async () => {
    const { container } = render(<BarChart label="Resultados" data={results} index="name" series={[{ key: "calls", label: "Llamadas" }]} />)
    expect(await drawnText(container)).toEqual(expect.arrayContaining(["Cita", "Información", "120", "95"]))
  })
  it("si los nombres no caben, las barras se tumban", async () => {
    sizeCharts(300)
    const five = ["Cita", "Información", "Resuelto", "Derivado", "Sin resolver"].map((name, i) => ({ name, calls: 120 - i * 20 }))
    const { container } = render(<BarChart label="Resultados" data={five} index="name" series={[{ key: "calls", label: "Llamadas" }]} />)
    await drawnText(container)
    const at = (text: string) => {
      const el = [...container.querySelectorAll("svg text")].find((t) => t.textContent === text)
      const [, x, y] = /matrix\(1,0,0,1,([\d.-]+),([\d.-]+)\)|translate\(([\d.-]+)[ ,]([\d.-]+)\)/.exec(el?.getAttribute("transform") ?? "")?.filter((v) => v !== undefined) ?? []
      return { x: Number(x), y: Number(y) }
    }
    expect(at("Cita").x).toBe(at("Información").x)
    expect(at("Cita").y).toBeLessThan(at("Información").y)
  })
})
