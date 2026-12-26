import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { House, Users } from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SidebarProvider } from "../ui/sidebar"
import { TooltipProvider } from "../ui/tooltip"
import { AppShell } from "./app-shell"
import { RealmRail } from "./realm-rail"
import { SidebarBookmarksItem } from "./sidebar-bookmarks"
import { SidebarNavItem } from "./sidebar-nav-item"
import { SidebarShell } from "./sidebar-shell"
import { UserMenu } from "./user-menu"

const inSidebar = (ui: ReactNode) =>
  render(
    <TooltipProvider>
      <SidebarProvider>{ui}</SidebarProvider>
    </TooltipProvider>,
  )

beforeEach(() => {
  window.innerWidth = 1280
})

describe("AppShell", () => {
  it("la miga acaba en la página, y con una ficha abierta la página es un enlace a su lista", () => {
    const { rerender } = render(<AppShell sectionLabel="CRM" pageLabel="Contactos" pageHref="/contactos">x</AppShell>)
    const crumb = () => screen.getByRole("navigation", { name: "Dónde estás" })
    expect(within(crumb()).getByText("Contactos").getAttribute("aria-current")).toBe("page")
    expect(within(crumb()).queryByRole("link", { name: "Contactos" })?.getAttribute("href")).toBeFalsy()
    rerender(
      <AppShell sectionLabel="CRM" pageLabel="Contactos" pageHref="/contactos" entityLabel="Lucía Martín">
        x
      </AppShell>,
    )
    expect(within(crumb()).getByRole("link", { name: "Contactos" }).getAttribute("href")).toBe("/contactos")
    expect(within(crumb()).getByText("Lucía Martín").getAttribute("aria-current")).toBe("page")
  })

  it("el botón de la cabecera pliega la lista de módulos, también si la app guarda el estado", () => {
    const onOpenChange = vi.fn()
    const { container, rerender } = render(
      <AppShell open onOpenChange={onOpenChange} sidebar={<SidebarShell>módulos</SidebarShell>}>
        x
      </AppShell>,
    )
    const state = () => container.querySelector("[data-slot=sidebar][data-state]")?.getAttribute("data-state")
    expect(state()).toBe("expanded")
    fireEvent.click(screen.getByRole("button", { name: "Mostrar u ocultar el menú" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    rerender(
      <AppShell open={false} onOpenChange={onOpenChange} sidebar={<SidebarShell>módulos</SidebarShell>}>
        x
      </AppShell>,
    )
    expect(state()).toBe("collapsed")
  })

  it("Comentarios y Rambo solo salen si se piden", () => {
    const onFeedback = vi.fn()
    const onAssistantClick = vi.fn()
    const { rerender } = render(<AppShell pageLabel="Inicio">x</AppShell>)
    expect(screen.queryByRole("button", { name: "Comentarios" })).toBeNull()
    expect(screen.queryByRole("button", { name: "Rambo IA" })).toBeNull()
    rerender(
      <AppShell pageLabel="Inicio" onFeedback={onFeedback} showAssistantButton onAssistantClick={onAssistantClick}>
        x
      </AppShell>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Comentarios" }))
    fireEvent.click(screen.getByRole("button", { name: "Rambo IA" }))
    expect(onFeedback).toHaveBeenCalledOnce()
    expect(onAssistantClick).toHaveBeenCalledOnce()
  })
})

describe("SidebarShell", () => {
  it("recuerda por dónde iba la lista al volver a montarse, y cada contexto lo suyo", () => {
    const list = (key: string) => (
      <SidebarProvider>
        <SidebarShell scrollKey={key}>módulos</SidebarShell>
      </SidebarProvider>
    )
    const content = (c: HTMLElement) => c.querySelector("[data-slot=sidebar-content]") as HTMLElement
    const first = render(list("ops"))
    content(first.container).scrollTop = 120
    fireEvent.scroll(content(first.container))
    first.unmount()
    expect(content(render(list("ops")).container).scrollTop).toBe(120)
    expect(content(render(list("admin")).container).scrollTop).toBe(0)
  })
})

describe("SidebarNavItem", () => {
  it("es un enlace que dice si es la página actual", () => {
    inSidebar(
      <>
        <SidebarNavItem href="/inicio" icon={House} label="Inicio" active />
        <SidebarNavItem href="/contactos" icon={Users} label="Contactos" active={false} badge="3" />
      </>,
    )
    expect(screen.getByRole("link", { name: "Inicio" }).getAttribute("aria-current")).toBe("page")
    const other = screen.getByRole("link", { name: "Contactos" })
    expect(other.getAttribute("href")).toBe("/contactos")
    expect(other.hasAttribute("aria-current")).toBe(false)
    expect(screen.getByText("3")).toBeTruthy()
  })

  it("la chincheta marca y desmarca sin ir a la página", () => {
    const onToggleBookmark = vi.fn()
    const onNavigate = vi.fn()
    inSidebar(
      <div onClick={(e) => (e.target as HTMLElement).closest("a") && onNavigate()}>
        <SidebarNavItem href="/inicio" icon={House} label="Inicio" active={false} bookmarkable onToggleBookmark={onToggleBookmark} />
        <SidebarNavItem href="/contactos" icon={Users} label="Contactos" active={false} bookmarkable bookmarked />
      </div>,
    )
    fireEvent.click(screen.getByRole("button", { name: "Marcar: Inicio" }))
    expect(onToggleBookmark).toHaveBeenCalledOnce()
    expect(onNavigate).not.toHaveBeenCalled()
    expect(screen.getByRole("button", { name: "Quitar marcador: Contactos" }).getAttribute("aria-pressed")).toBe("true")
  })
})

describe("SidebarNavItem con apartados", () => {
  it("los enseña debajo, se pliegan con la flecha y también tienen chincheta", () => {
    const onToggleBookmark = vi.fn()
    inSidebar(
      <SidebarNavItem href="/conversaciones" icon={House} label="Todas" active>
        <SidebarNavItem size="sub" href="/telefono" icon={Users} label="Teléfono" bookmarkable onToggleBookmark={onToggleBookmark} />
      </SidebarNavItem>,
    )
    expect(screen.getByRole("link", { name: "Teléfono" }).getAttribute("href")).toBe("/telefono")
    fireEvent.click(screen.getByRole("button", { name: "Marcar: Teléfono" }))
    expect(onToggleBookmark).toHaveBeenCalledOnce()
    const toggle = screen.getByRole("button", { name: "Mostrar u ocultar: Todas" })
    expect(toggle.getAttribute("aria-expanded")).toBe("true")
    fireEvent.click(toggle)
    expect(toggle.getAttribute("aria-expanded")).toBe("false")
    expect(screen.queryByRole("link", { name: "Teléfono" })).toBeNull()
  })
})

describe("RealmRail", () => {
  const realms = [
    { id: "agents", label: "Agentes IA", icon: House, active: true, onSelect: vi.fn() },
    { id: "crm", label: "CRM", icon: Users, onSelect: vi.fn() },
  ]
  const isOpen = () => !screen.getByRole("navigation").querySelector("[data-collapsible=icon]")

  it("se despliega al pasar el ratón, con un momento de espera, y con el teclado", () => {
    // happy-dom no conoce `:focus-visible`: aquí, como en el navegador al usar el teclado, lo cumple quien tiene el foco.
    const matches = Element.prototype.matches
    vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
      return selector === ":focus-visible" ? this === document.activeElement : matches.call(this, selector)
    })
    vi.useFakeTimers()
    inSidebar(<RealmRail realms={realms} ariaLabel="Áreas" />)
    const nav = screen.getByRole("navigation", { name: "Áreas" })
    expect(isOpen()).toBe(false)
    fireEvent.mouseEnter(nav)
    expect(isOpen()).toBe(false)
    act(() => void vi.advanceTimersByTime(200))
    expect(isOpen()).toBe(true)
    fireEvent.mouseLeave(nav)
    act(() => void vi.advanceTimersByTime(200))
    expect(isOpen()).toBe(false)
    act(() => screen.getByRole("button", { name: "CRM" }).focus())
    expect(isOpen()).toBe(true)
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it("lleva a cada área y dice en cuál estás", () => {
    inSidebar(<RealmRail realms={realms} ariaLabel="Áreas" />)
    fireEvent.click(screen.getByRole("button", { name: "CRM" }))
    expect(realms[1].onSelect).toHaveBeenCalledOnce()
    expect(screen.getByRole("button", { name: "Agentes IA" }).getAttribute("aria-current")).toBe("page")
  })

  it("la chincheta la deja abierta", () => {
    const onTogglePin = vi.fn()
    inSidebar(<RealmRail realms={realms} ariaLabel="Áreas" pinned onTogglePin={onTogglePin} pinLabel="Soltar" />)
    expect(isOpen()).toBe(true)
    fireEvent.click(screen.getByRole("button", { name: "Soltar" }))
    expect(onTogglePin).toHaveBeenCalledOnce()
  })
})

describe("SidebarBookmarksItem", () => {
  const bookmarks = [
    { id: "a", href: "/contactos", label: "Contactos", icon: Users },
    { id: "b", href: "/inicio", label: "Inicio", icon: House },
  ]
  const props = { bookmarks, onRemove: vi.fn(), onReorder: vi.fn() }

  it("sin marcadores no ocupa sitio", () => {
    const { container } = inSidebar(<SidebarBookmarksItem {...props} bookmarks={[]} />)
    expect(container.querySelector("[data-slot=sidebar-menu-item]")).toBeNull()
  })

  it("se abre al pasar el ratón solo si lo último que se pulsó fue la propia barra", () => {
    vi.useFakeTimers()
    render(
      <TooltipProvider>
        <SidebarProvider>
          <SidebarShell>
            <SidebarBookmarksItem {...props} />
          </SidebarShell>
        </SidebarProvider>
      </TooltipProvider>,
    )
    const row = screen.getByRole("button", { name: "Marcadores" })
    fireEvent.mouseEnter(row)
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.queryByRole("link", { name: "Contactos" })).toBeNull()
    fireEvent.mouseLeave(row)
    fireEvent.mouseDown(row)
    fireEvent.mouseEnter(row)
    act(() => void vi.advanceTimersByTime(300))
    expect(screen.getByRole("link", { name: "Contactos" })).toBeTruthy()
    vi.useRealTimers()
  })

  it("quita un marcador y abre la ventana para ordenarlos", () => {
    inSidebar(<SidebarBookmarksItem {...props} />)
    fireEvent.click(screen.getByRole("button", { name: "Marcadores" }))
    fireEvent.click(screen.getByRole("button", { name: "Quitar marcador: Inicio" }))
    expect(props.onRemove).toHaveBeenCalledWith("b")
    fireEvent.click(screen.getByRole("button", { name: "Ordenar" }))
    const dialog = screen.getByRole("dialog", { name: "Marcadores" })
    expect(within(dialog).getAllByRole("button", { name: /^Arrastra para reordenar/ })).toHaveLength(2)
  })
})

describe("UserMenu", () => {
  it("cambia el tema y el idioma, lleva a la configuración y cierra la sesión", async () => {
    const onThemeChange = vi.fn()
    const onLanguageChange = vi.fn()
    const onLogout = vi.fn()
    inSidebar(
      <UserMenu
        user={{ name: "Lucía Martín", email: "lucia@ejemplo.com" }}
        theme="light"
        onThemeChange={onThemeChange}
        language="es"
        onLanguageChange={onLanguageChange}
        onLogout={onLogout}
        settingsHref="/ajustes"
      />,
    )
    const open = () => fireEvent.keyDown(screen.getByRole("button", { name: /Lucía Martín/ }), { key: "Enter" })
    open()
    expect(screen.getByRole("menuitem", { name: "Configuración" }).getAttribute("href")).toBe("/ajustes")
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Tema" }), { key: "ArrowRight" })
    expect(screen.getByRole("menuitemradio", { name: "Claro" }).getAttribute("aria-checked")).toBe("true")
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Oscuro" }))
    expect(onThemeChange).toHaveBeenCalledWith("dark")
    open()
    fireEvent.keyDown(screen.getByRole("menuitem", { name: "Idioma" }), { key: "ArrowRight" })
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Català" }))
    expect(onLanguageChange).toHaveBeenCalledWith("ca")
    open()
    fireEvent.click(screen.getByRole("menuitem", { name: "Cerrar sesión" }))
    expect(onLogout).toHaveBeenCalledOnce()
  })

  it("en el móvil, el tema y el idioma van en el propio menú: al lado no cabe otro", () => {
    window.innerWidth = 390
    const onThemeChange = vi.fn()
    const onLanguageChange = vi.fn()
    inSidebar(
      <UserMenu
        user={{ name: "Lucía Martín", email: "lucia@ejemplo.com" }}
        theme="light"
        onThemeChange={onThemeChange}
        language="es"
        onLanguageChange={onLanguageChange}
      />,
    )
    const open = () => fireEvent.keyDown(screen.getByRole("button", { name: /Lucía Martín/ }), { key: "Enter" })
    const option = (group: string, name: string) => within(screen.getByRole("group", { name: group })).getByRole("menuitemradio", { name })
    open()
    expect(option("Tema", "Claro").getAttribute("aria-checked")).toBe("true")
    fireEvent.click(option("Tema", "Oscuro"))
    expect(onThemeChange).toHaveBeenCalledWith("dark")
    open()
    expect(option("Idioma", "Español").getAttribute("aria-checked")).toBe("true")
    fireEvent.click(option("Idioma", "Català"))
    expect(onLanguageChange).toHaveBeenCalledWith("ca")
  })
})
