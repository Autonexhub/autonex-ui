import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { IntegrationCard, IntegrationDetailHeader, IntegrationPrompt, IntegrationStatusBadge } from "./integrations"

afterEach(cleanup)

const servicio = { name: "Google Calendar", description: "Reservas en tu agenda" }

describe("estados de una integración", () => {
  it("reduce los cinco de la API a tres", () => {
    const { container } = render(
      <>{(["connected", "platform", "disconnected", "unconfigured", "error"] as const).map((s) => <IntegrationStatusBadge key={s} state={s} detail="none" />)}</>,
    )
    expect([...container.children].map((c) => c.textContent)).toEqual(["Conectado", "Conectado", "Sin conectar", "Sin conectar", "Error"])
  })

  it("quién lo gestiona sale como texto", () => {
    render(<IntegrationStatusBadge state="platform" />)
    expect(screen.getByText("Lo gestiona Autonex")).toBeTruthy()
  })

  it("la tarjeta y la cabecera enseñan el error, o la cuenta y quién lo gestiona", () => {
    const { rerender } = render(<IntegrationCard {...servicio} state="error" error="La sesión ha caducado" account="hola@ejemplo.es" />)
    expect(screen.getByText("La sesión ha caducado")).toBeTruthy()
    rerender(<IntegrationCard {...servicio} state="platform" account="hola@ejemplo.es" meta="Última sincronización hace 5 min" />)
    for (const fact of ["Lo gestiona Autonex", "hola@ejemplo.es", "Última sincronización hace 5 min"]) expect(screen.getByText(fact)).toBeTruthy()
    rerender(<IntegrationDetailHeader {...servicio} state="error" error="La sesión ha caducado" />)
    expect(screen.getByText("La sesión ha caducado")).toBeTruthy()
  })

  it("en su página, la descripción sale entera", () => {
    render(<IntegrationDetailHeader {...servicio} state="connected" />)
    expect(screen.getByText(servicio.description).className).not.toMatch(/\bline-clamp-\d/)
  })

  it("en su página y en el aviso, el texto guarda un ancho y es el botón el que baja", () => {
    const { rerender } = render(<IntegrationDetailHeader {...servicio} state="connected" actions={<button>Documentación</button>} />)
    const texto = () => screen.getByText(servicio.description).closest("[data-slot=item-content]")!.className
    expect(texto()).toMatch(/\bbasis-/)
    rerender(<IntegrationPrompt title="Conecta Fathom" description={servicio.description} actionLabel="Conectar" onAction={() => {}} />)
    expect(texto()).toMatch(/\bbasis-/)
  })
})

describe("abrir una integración", () => {
  it("se pulsa la tarjeta entera, que se llama como el servicio", () => {
    const onOpen = vi.fn()
    render(<IntegrationCard {...servicio} state="connected" onOpen={onOpen} />)
    fireEvent.click(screen.getByRole("button", { name: "Google Calendar" }))
    expect(onOpen).toHaveBeenCalled()
  })

  it("el aviso lleva a conectarla", () => {
    const onAction = vi.fn()
    render(<IntegrationPrompt title="Conecta Fathom" actionLabel="Conectar" onAction={onAction} />)
    fireEvent.click(screen.getByRole("button", { name: "Conectar" }))
    expect(onAction).toHaveBeenCalled()
  })
})
