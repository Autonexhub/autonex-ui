import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ScoreBadge } from "./score-badge"

describe("ScoreBadge", () => {
  it("escribe la nota en español, con un decimal como mucho", () => {
    const { container } = render(<><ScoreBadge score={9.25} scale={10} /><ScoreBadge score={4} scale={5} /><ScoreBadge score={72.5} /><ScoreBadge score={null} /></>)
    expect([...container.children].map((c) => c.textContent)).toEqual(["9,3", "4", "72,5", "—"])
  })
})
