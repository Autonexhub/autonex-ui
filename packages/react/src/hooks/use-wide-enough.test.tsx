import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { useWideEnough } from "./use-wide-enough"

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  document.documentElement.style.fontSize = ""
})

function Panel() {
  const [body, wide] = useWideEnough(46)
  return <div ref={body}>{wide ? "Dos columnas" : "Una"}</div>
}

describe("useWideEnough", () => {
  it.each([[690, "Dos columnas"], [689, "Una"]])("con la letra base a 15 px, 46 rem son 690 px: con %i, %s", (width, text) => {
    document.documentElement.style.fontSize = "15px"
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(width)
    render(<Panel />)
    expect(screen.getByText(text)).toBeTruthy()
  })
})
