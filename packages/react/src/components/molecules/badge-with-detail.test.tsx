import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { BadgeWithDetail } from "./badge-with-detail"

describe("BadgeWithDetail", () => {
  it("una fecha no se parte en dos líneas aunque la columna sea estrecha; un motivo largo, sí", () => {
    render(
      <>
        <BadgeWithDetail detail="Vence el 14 de septiembre">Pendiente</BadgeWithDetail>
        <BadgeWithDetail detail="Falta el visto bueno de Recepción y el del centro">Pendiente</BadgeWithDetail>
      </>,
    )
    const oneLine = (text: RegExp) => screen.getByText(text).classList.contains("whitespace-nowrap")
    expect([oneLine(/^Vence/), oneLine(/^Falta/)]).toEqual([true, false])
  })
})
