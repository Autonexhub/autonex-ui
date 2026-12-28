import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { KanbanColumnTitle } from "./kanban"

describe("KanbanColumnTitle", () => {
  it("lleva el punto del color que elige cada empresa para sus fases", () => {
    render(<KanbanColumnTitle label="Propuesta" color="#F97316" />)
    const dot = screen.getByText("Propuesta").previousElementSibling as HTMLElement
    expect(dot.style.background).toMatch(/#F97316|rgb\(249, 115, 22\)/i)
  })
})
