import { describe, expect, it } from "vitest"
import { render, screen, within } from "@testing-library/react"
import { PublicPage } from "./public-page"

describe("PublicPage", () => {
  it("el logotipo arriba, el título de la página en el centro y el pie abajo", () => {
    render(<PublicPage title="Entra en tu cuenta" description="Con tu correo" footer="© 2026 Autonex"><button type="button">Entrar</button></PublicPage>)
    expect(within(screen.getByRole("banner")).getByRole("img", { name: "Autonex" })).toBeTruthy()
    const main = within(screen.getByRole("main"))
    expect(main.getByRole("heading", { level: 1 }).textContent).toBe("Entra en tu cuenta")
    expect(main.getByText("Con tu correo")).toBeTruthy()
    expect(main.getByRole("button", { name: "Entrar" })).toBeTruthy()
    expect(screen.getByRole("contentinfo").textContent).toBe("© 2026 Autonex")
  })

  it("sin título, el centro es de lo que se le ponga; con otro logotipo y con botones arriba", () => {
    render(<PublicPage logo={<img src="logo.png" alt="Gimnasio Norte" />} actions={<button type="button">Oscuro</button>}><h1>Reserva tu clase</h1></PublicPage>)
    const banner = within(screen.getByRole("banner"))
    expect(banner.queryByRole("img", { name: "Autonex" })).toBeNull()
    expect(banner.getByRole("img", { name: "Gimnasio Norte" })).toBeTruthy()
    expect(banner.getByRole("button", { name: "Oscuro" })).toBeTruthy()
    expect(screen.getAllByRole("heading")).toHaveLength(1)
    expect(screen.queryByRole("contentinfo")).toBeNull()
  })

  it("la imagen no le dice nada a un lector de pantalla", () => {
    const { container } = render(<PublicPage title="Entra en tu cuenta" image="entrar.jpg" />)
    expect(container.querySelector("img")!.getAttribute("alt")).toBe("")
  })
})
