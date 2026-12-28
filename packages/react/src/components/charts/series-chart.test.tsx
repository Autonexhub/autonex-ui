import { describe, expect, it, vi } from "vitest"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import { drawnText, sizeCharts, textAt, useCharts } from "../../test/charts"
import { AreaChart, BarChart, SeriesChart } from "./series-chart"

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

  it("al final de cada línea va su nombre, salvo que se junten: entonces queda en la leyenda", async () => {
    const ending = (phone: number, web: number) => [{ day: "Lun", phone: 100, web: 0 }, { day: "Mar", phone, web }]
    const { container, rerender } = render(<AreaChart label="Conversaciones" data={ending(80, 20)} index="day" series={channels} />)
    expect(await drawnText(container)).toEqual(expect.arrayContaining(["Teléfono", "Web"]))
    rerender(<AreaChart label="Conversaciones" data={ending(22, 20)} index="day" series={channels} />)
    await waitFor(async () => {
      const drawn = await drawnText(container)
      expect(drawn).not.toContain("Teléfono")
      expect(drawn).not.toContain("Web")
    })
    expect(screen.getByRole("button", { name: "Web" })).toBeTruthy()
  })

  it("una previsión que empieza a mitad se dibuja entera y su globo dice el mes que es", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: false } as MediaQueryList)
    const set = vi.spyOn(Element.prototype, "setAttribute")
    const months = [
      { month: "Oct", real: 10, forecast: null },
      { month: "Nov", real: null, forecast: 12 },
      { month: "Dic", real: null, forecast: 14 },
    ]
    const { container } = render(
      <AreaChart label="Caja" data={months} index="month" series={[{ key: "real", label: "Real" }, { key: "forecast", label: "Previsión", dashed: true }]} />,
    )
    await waitFor(() => expect(textAt(container, "Previsión").x).toBeGreaterThan(400))
    expect(set.mock.calls.filter(([, value]) => String(value).includes("NaN"))).toEqual([])
    fireEvent.keyDown(screen.getByRole("img"), { key: "End" })
    await waitFor(() => expect(container.querySelector("[data-row]")?.parentElement?.textContent).toContain("Dic"))
    expect(container.querySelector("[data-row]")?.textContent).toBe("Previsión14")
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

  describe("el objetivo es una línea con su nombre", () => {
    const target = { value: 1000, label: "Objetivo 1.000" }
    /** Hasta dónde llega la línea discontinua: el borde derecho del dibujo. */
    const edge = (el: HTMLElement) => Math.max(...[...el.querySelectorAll("svg path[stroke-dasharray]")].map((p) => Number(/L([\d.]+) /.exec(p.getAttribute("d") ?? "")?.[1] ?? 0)))

    it("a la derecha, donde no tapa ningún dato", async () => {
      const { container } = render(<AreaChart label="Llamadas" data={days} index="day" series={[channels[0]]} target={target} />)
      await drawnText(container)
      expect(textAt(container, target.label).x).toBeGreaterThan(edge(container))
    })
    it.each([
      ["sola", []],
      ["con barras apiladas", [{ key: "a", label: "Fijo", type: "bar", stack: "s" }, { key: "b", label: "Variable", type: "bar", stack: "s" }]],
    ] as const)("a ninguna altura pisa lo que se lee al final de la línea, %s", async (_, bars) => {
      const rows = [{ month: "Oct", v: 1010, a: 900, b: 1200 }, { month: "Nov", v: 400, a: 800, b: 700 }]
      for (let value = 0; value <= 1000; value += 25) {
        const { container, unmount } = render(
          <SeriesChart type="area" label="Caja" data={rows} index="month" series={[...bars, { key: "v", label: "Saldo" }]} endText={{ v: "Saldo 400" }} target={{ value, label: "Colchón" }} />,
        )
        await drawnText(container)
        const [name, end] = [textAt(container, "Colchón"), textAt(container, "Saldo 400")]
        expect(Math.abs(name.y - end.y), `con ${value}: ${JSON.stringify([name, end])}`).toBeGreaterThanOrEqual(14)
        unmount()
      }
    })
    it("con barras, después de la última: ni él ni el final de la línea la tapan", async () => {
      const rows = [{ month: "Oct", v: 1010, a: 900, b: 1200 }, { month: "Nov", v: 400, a: 800, b: 700 }]
      for (const width of [560, 900]) {
        sizeCharts(width)
        const { container, unmount } = render(
          <SeriesChart type="bar" label="Caja" data={rows} index="month" series={[{ key: "a", label: "Cobros" }, { key: "b", label: "Pagos" }, { key: "v", label: "Saldo", type: "line" }]} endText={{ v: "Saldo 400" }} target={{ value: 300, label: "Colchón" }} />,
        )
        await drawnText(container)
        for (const text of ["Colchón", "Saldo 400"]) {
          expect(textAt(container, text).x, `${text}, con ${width}`).toBeGreaterThanOrEqual(edge(container))
          expect(textAt(container, text).x - edge(container), `${text}, con ${width}`).toBeLessThan(24)
        }
        unmount()
      }
    })
    it("en la leyenda, si no hay ancho", async () => {
      sizeCharts(320)
      const { container } = render(<AreaChart label="Llamadas" data={days} index="day" series={[channels[0]]} target={target} />)
      expect(await drawnText(container)).not.toContain(target.label)
      expect(screen.getByText(target.label)).toBeTruthy()
    })
  })
})

describe("SeriesChart", () => {
  it("el nombre de un punto crece hacia donde la línea le deja sitio", async () => {
    const side = async (values: number[]) => {
      const data = values.map((v, i) => ({ month: `M${i}`, v }))
      const { container } = render(<SeriesChart type="area" label="ARR" data={data} index="month" series={[{ key: "v", label: "ARR" }]} points={[{ index: "M4", value: values[4], label: "Hito" }]} />)
      await drawnText(container)
      return textAt(container, "Hito").anchor
    }
    const rising = [100, 200, 300, 400, 500, 600, 700, 800, 900]
    expect(await side(rising)).toBe("end")
    expect(await side([...rising].reverse())).toBe("start")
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
    const at = (text: string) => textAt(container, text)
    expect(at("Cita").x).toBe(at("Información").x)
    expect(at("Cita").y).toBeLessThan(at("Información").y)
  })
})
