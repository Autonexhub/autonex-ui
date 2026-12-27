import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { setLocale } from "../../lib/locale"
import { DateRangePicker, type DateRangePickerProps, type DateRangeValue } from "./date-picker"

beforeEach(() => {
  // Miércoles.
  vi.useFakeTimers({ toFake: ["Date"], now: new Date(2026, 10, 18, 10) })
})
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  setLocale("es-ES")
})

const onChange = vi.fn()
function Picker({ initial = null, ...props }: Partial<DateRangePickerProps> & { initial?: DateRangeValue | null }) {
  const [value, setValue] = useState<DateRangeValue | null>(initial)
  return (
    <DateRangePicker
      aria-label="Fechas"
      value={value}
      onChange={(v) => {
        onChange(v)
        setValue(v)
      }}
      {...props}
    />
  )
}
const open = (props?: Parameters<typeof Picker>[0]) => {
  onChange.mockClear()
  render(<Picker {...props} />)
  fireEvent.click(screen.getByRole("button", { name: "Fechas" }))
}
const day = (n: number, month = 10) =>
  document.querySelector<HTMLButtonElement>(`td:not([data-outside]) button[data-day="${new Date(2026, month, n).toLocaleDateString("es")}"]`)!
const last = () => onChange.mock.lastCall?.[0]

describe("DateRangePicker: de qué día a qué día", () => {
  it("el primer día vale solo y queda abierto para el último", () => {
    open()
    fireEvent.click(day(20))
    expect(last()).toEqual({ from: "2026-11-20", to: "2026-11-20" })
    expect(screen.getByText("Elige el último día")).toBeTruthy()
  })

  it("con el segundo se cierra, y da igual cuál se pulse antes", () => {
    open()
    fireEvent.click(day(20))
    fireEvent.click(day(3, 11))
    expect(last()).toEqual({ from: "2026-11-20", to: "2026-12-03" })
    expect(screen.queryByRole("dialog")).toBeNull()

    cleanup()
    open()
    fireEvent.click(day(20))
    fireEvent.click(day(9))
    expect(last()).toEqual({ from: "2026-11-09", to: "2026-11-20" })
  })

  it("un solo día se cierra con «Solo este día» o pulsándolo dos veces", () => {
    open()
    fireEvent.click(day(20))
    fireEvent.click(screen.getByRole("button", { name: "Solo este día" }))
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("dialog")).toBeNull()

    cleanup()
    open()
    fireEvent.click(day(20))
    fireEvent.click(day(20))
    expect(last()).toEqual({ from: "2026-11-20", to: "2026-11-20" })
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("con un rango puesto, el primer día empieza otro", () => {
    open({ initial: { from: "2026-11-09", to: "2026-11-20" } })
    fireEvent.click(day(12))
    expect(last()).toEqual({ from: "2026-11-12", to: "2026-11-12" })
  })

  it("los atajos miran hacia delante", () => {
    const picked = (name: string) => {
      open()
      fireEvent.click(screen.getByRole("button", { name }))
      expect(screen.queryByRole("dialog")).toBeNull()
      cleanup()
      return Object.values(last()).join(" ")
    }
    expect(picked("Hoy")).toBe("2026-11-18 2026-11-18")
    expect(picked("Mañana")).toBe("2026-11-19 2026-11-19")
    expect(picked("Resto de la semana")).toBe("2026-11-18 2026-11-22")
    expect(picked("Próxima semana")).toBe("2026-11-23 2026-11-29")
    expect(picked("Próximo mes")).toBe("2026-12-01 2026-12-31")
  })

  it("la semana empieza el mismo día que en su calendario", () => {
    setLocale("en-US")
    open()
    fireEvent.click(screen.getByRole("button", { name: "Próxima semana" }))
    expect(last()).toEqual({ from: "2026-11-22", to: "2026-11-28" })
  })

  it("con límites, el atajo que cae fuera se apaga y el que asoma se recorta", () => {
    open({ min: "2026-11-20", max: "2026-12-10" })
    expect(day(19).disabled).toBe(true)
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Hoy" }).disabled).toBe(true)
    fireEvent.click(screen.getByRole("button", { name: "Próximo mes" }))
    expect(last()).toEqual({ from: "2026-12-01", to: "2026-12-10" })
  })

  it("escribe las dos fechas, o una si es un solo día, y se puede quitar", () => {
    render(<Picker size="field" clearable initial={{ from: "2026-11-09", to: "2026-11-20" }} />)
    expect(screen.getByText("09/11/2026 – 20/11/2026")).toBeTruthy()
    fireEvent.click(screen.getByLabelText("Quitar fechas"))
    expect(last()).toBeNull()
    expect(screen.getByText("Elegir fechas")).toBeTruthy()
    cleanup()
    render(<Picker size="field" initial={{ from: "2026-11-09", to: "2026-11-09" }} />)
    expect(screen.getByText("09/11/2026")).toBeTruthy()
  })

  it("los textos se cambian con `labels`", () => {
    open({ labels: { nextWeek: "La setmana que ve", pickLast: "Tria l'últim dia" } })
    expect(screen.getByRole("button", { name: "La setmana que ve" })).toBeTruthy()
    fireEvent.click(day(20))
    expect(screen.getByText("Tria l'últim dia")).toBeTruthy()
  })
})
