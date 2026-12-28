import { render, screen } from "@testing-library/react"
import { KeyIcon } from "@phosphor-icons/react"
import { describe, expect, it } from "vitest"
import { SyncButton } from "../finance/sync-button"
import { BookingConfirmation } from "./booking"
import { GoogleCalendarCard } from "./google-calendar-card"
import { IntegrationCard, IntegrationCardSkeleton, IntegrationDetailHeader, IntegrationPrompt } from "./integrations"
import { MeetingRecordingCard, MeetingRecordingCardSkeleton } from "./meeting-recording"
import { ServiceIcon, type ServiceName } from "./service-icon"
import { SERVICE_LOGOS } from "./service-logos"

const services = Object.keys(SERVICE_LOGOS) as ServiceName[]
const icons = (el: ParentNode) => [...el.querySelectorAll<HTMLElement>("[data-slot=service-icon]")]
const drawing = (icon: Element) => icon.querySelector("svg")!.innerHTML

describe("ServiceIcon", () => {
  it("un cuadrado blanco, también en oscuro, que no lee el lector de pantalla", () => {
    const { container } = render(<ServiceIcon service="hubspot" />)
    const [icon] = icons(container)
    expect(icon!.className).toMatch(/\bbg-white\b/)
    expect(icon!.className).not.toContain("dark:")
    expect(icon!.getAttribute("aria-hidden")).toBe("true")
  })

  it("cada servicio lleva su logotipo, centrado en un lienzo cuadrado", () => {
    const { container } = render(<>{services.map((name) => <ServiceIcon key={name} service={name} />)}</>)
    const all = icons(container)
    expect(new Set(all.map(drawing)).size).toBe(services.length)
    for (const icon of all) {
      const [, , width, height] = icon.querySelector("svg")!.getAttribute("viewBox")!.split(" ").map(Number)
      expect(width, icon.outerHTML.slice(0, 80)).toBe(height)
    }
  })

  it("el de Google, para entrar con su cuenta, en sus cuatro colores", () => {
    const { container } = render(<ServiceIcon service="google" size="sm" />)
    expect([...container.querySelectorAll("path")].map((path) => path.getAttribute("fill"))).toEqual(["#4285f4", "#34a853", "#fbbc05", "#eb4335"])
  })

  it("dos iguales en la misma página no comparten degradados: si se oculta uno, el otro sigue entero", () => {
    const { container } = render(<><ServiceIcon service="google-calendar" /><ServiceIcon service="google-calendar" /></>)
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id)
    expect(ids.length).toBeGreaterThan(0)
    expect(new Set(ids).size).toBe(ids.length)
    for (const [, ref] of container.innerHTML.matchAll(/url\(#([^)]+)\)/g)) expect(ids).toContain(ref)
  })

  it("el que no conoce lleva el icono que se le pase, y sin él, un enchufe", () => {
    const { container, rerender } = render(<ServiceIcon><KeyIcon data-testid="llave" /></ServiceIcon>)
    expect(icons(container)[0]!.contains(screen.getByTestId("llave"))).toBe(true)
    rerender(<ServiceIcon />)
    expect(icons(container)[0]!.querySelector("svg")).toBeTruthy()
  })
})

describe("todo lo que conecta con otro servicio lleva su icono", () => {
  const lines = (icon: Element) => [...icon.querySelectorAll("path")].map((path) => path.getAttribute("d"))
  const shows = (el: ParentNode, service: ServiceName) => {
    const { container, unmount } = render(<ServiceIcon service={service} />)
    const logo = lines(icons(container)[0]!)
    unmount()
    expect(icons(el).map(lines)).toEqual([logo])
  }
  const fathom = { service: "fathom", name: "Fathom", description: "Graba tus reuniones", state: "connected" } as const

  it("la tarjeta, la cabecera y el aviso para conectar", () => {
    for (const piece of [
      <IntegrationCard {...fathom} />,
      <IntegrationDetailHeader {...fathom} />,
      <IntegrationPrompt service="fathom" title="Conecta Fathom" actionLabel="Conectar" onAction={() => {}} />,
    ]) {
      const { container, unmount } = render(piece)
      shows(container, "fathom")
      unmount()
    }
  })

  it("Google Calendar, conectado o no", () => {
    for (const connected of [false, true]) {
      const { container, unmount } = render(
        <GoogleCalendarCard google={{ connected }} calendars={null} loadingCalendars={false} busy={false} onConnect={() => {}} onDisconnect={() => {}} onSaveCalendars={() => {}} />,
      )
      shows(container, "google-calendar")
      unmount()
    }
  })

  it("una reunión grabada, con el de quien la grabó; si no se dice, una cámara", () => {
    const { container, rerender } = render(<MeetingRecordingCard service="fathom" title="Entrevista" />)
    shows(container, "fathom")
    rerender(<MeetingRecordingCard title="Entrevista" />)
    expect(icons(container)).toHaveLength(1)
  })

  it("los botones que llevan a otro servicio", () => {
    render(<SyncButton lastRun={null} onSync={() => {}} />)
    shows(screen.getByRole("button", { name: "Sincronizar con Holded" }), "holded")
    render(<BookingConfirmation email="ana@example.com" result={{ meeting: { scheduled_at: "2026-12-23 10:00:00", duration_minutes: 30, timezone: "Europe/Madrid", host_name: "Marta García" } }} />)
    shows(screen.getByRole("link", { name: "Añadir a Google Calendar" }), "google-calendar")
  })

  it("mientras carga, el hueco del icono mide lo mismo", () => {
    const shape = (el: Element) => [...el.classList].filter((c) => c.startsWith("size-") || c.startsWith("rounded-")).sort()
    const { container } = render(<ServiceIcon />)
    for (const skeleton of [<IntegrationCardSkeleton />, <MeetingRecordingCardSkeleton />]) {
      expect(shape(render(skeleton).container.querySelector("[data-slot=skeleton]")!)).toEqual(shape(icons(container)[0]!))
    }
  })
})
