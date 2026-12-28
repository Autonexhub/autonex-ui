import { describe, expect, it } from "vitest"
import { fireEvent, render, screen } from "@testing-library/react"
import { TextDiff } from "./text-diff"

const marks = (tag: string) => [...document.querySelectorAll(tag)].map((e) => e.textContent)
const LONG = Array.from({ length: 8 }, (_, i) => `Línea ${i + 1}`)

describe("TextDiff", () => {
  it("un valor corto se lee en una línea, con lo quitado y lo nuevo separados", () => {
    render(<TextDiff before="Piscina" after="Piscina cubierta" />)
    expect([marks("del"), marks("ins")]).toEqual([[], [" cubierta"]])
    document.body.innerHTML = ""
    const { container } = render(<TextDiff before="9,50" after="9,99" />)
    expect(container.textContent).toBe("9,50 9,99")
  })

  it("en un texto largo dice cuántas líneas cambian y pliega las iguales", () => {
    const after = [...LONG]
    after[3] = "Línea cuatro"
    render(<TextDiff before={LONG.join("\n")} after={[...after, "Una más", "Y otra"].join("\n")} />)
    expect(screen.getByText("1 línea cambiada, 2 líneas nuevas")).toBeTruthy()
    expect([marks("del"), marks("ins")]).toEqual([["4"], ["cuatro", "Una más", "Y otra"]])
    expect(screen.queryByText("Línea 1")).toBeNull()
    fireEvent.click(screen.getAllByRole("button", { name: "2 líneas iguales" })[0])
    expect(screen.getByText("Línea 1")).toBeTruthy()
  })

  it("en otro idioma", () => {
    const labels = { changed: (n: number) => `${n} changed`, same: (n: number) => `${n} unchanged` }
    render(<TextDiff before={LONG.join("\n")} after={LONG.join("\n").replace("Línea 1", "Line 1")} labels={labels} />)
    expect(screen.getByText("1 changed")).toBeTruthy()
    expect(screen.getByRole("button", { name: "6 unchanged" })).toBeTruthy()
  })
})
