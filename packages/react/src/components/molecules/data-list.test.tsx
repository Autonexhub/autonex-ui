import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { DataList, DataRow } from "./data-list"

describe("DataList", () => {
  it("cada dato lleva su nombre y su valor", () => {
    render(
      <DataList>
        <DataRow label="Canal">WhatsApp</DataRow>
        <DataRow label="Mensajes">{0}</DataRow>
      </DataList>,
    )
    expect(screen.getAllByRole("term").map((el) => el.textContent)).toEqual(["Canal", "Mensajes"])
    expect(screen.getAllByRole("definition").map((el) => el.textContent)).toEqual(["WhatsApp", "0"])
  })

  it("lo que no se sabe es una raya, no un hueco", () => {
    render(
      <DataList>
        <DataRow label="Correo">{null}</DataRow>
        <DataRow label="Teléfono">{""}</DataRow>
        <DataRow label="Centro">{false}</DataRow>
        <DataRow label="Departamento" />
      </DataList>,
    )
    expect(screen.getAllByRole("definition").map((el) => el.textContent)).toEqual(["—", "—", "—", "—"])
  })
})
