import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { LocationMultiSelect } from "./location-multi-select"

const field = { locations: [{ id: 1, name: "Serrano" }], value: [1], onChange: () => {} }

describe("LocationMultiSelect", () => {
  it("se llama como su etiqueta y, si va suelto, «Centros»", () => {
    const { rerender } = render(<LocationMultiSelect {...field} />)
    expect(screen.getByRole("combobox", { name: "Centros" })).toBeTruthy()
    rerender(
      <>
        <label htmlFor="sedes">Sedes de Ana</label>
        <LocationMultiSelect {...field} id="sedes" />
      </>,
    )
    expect(screen.getByRole("combobox", { name: "Sedes de Ana" })).toBeTruthy()
  })
})
