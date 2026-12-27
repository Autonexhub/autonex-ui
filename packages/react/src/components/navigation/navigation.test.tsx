import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { House, Users } from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SidebarProvider } from "../ui/sidebar"
import { TooltipProvider } from "../ui/tooltip"
import { AppShell } from "./app-shell"
import { AppSidebar } from "./app-sidebar"
import { SidebarBookmarksItem } from "./sidebar-bookmarks"
import { SidebarNavItem } from "./sidebar-nav-item"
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

  it("la segunda barra se pliega desde ella y se abre desde la cabecera, también si la app guarda el estado", () => {
    const onOpenChange = vi.fn()
    const shell = (open: boolean) => (
      <AppShell open={open} onOpenChange={onOpenChange} sidebar={<AppSidebar sections={[]}>páginas</AppSidebar>}>
        x
      </AppShell>
    )
    const { rerender } = render(shell(true))
    expect(screen.queryByRole("button", { name: "Mostrar u ocultar el menú" })).toBeNull()
    fireEvent.click(screen.getByRole("button", { name: "Plegar la lista" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    rerender(shell(false))
    fireEvent.click(screen.getByRole("button", { name: "Mostrar u ocultar el menú" }))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
  })

  it("el botón de Rambo solo sale si se pide y se va con el panel abierto", () => {
    const onAssistantClick = vi.fn()
    const button = () => screen.queryByRole("button", { name: "Rambo IA" })
    const { rerender } = render(<AppShell pageLabel="Inicio">x</AppShell>)
    expect(button()).toBeNull()
    const shell = (open: boolean) => (
      <AppShell showAssistantButton onAssistantClick={onAssistantClick} assistantPanelOpen={open} assistantPanel="panel">
        x
      </AppShell>
    )
    rerender(shell(false))
    fireEvent.click(button()!)
    expect(onAssistantClick).toHaveBeenCalledOnce()
    rerender(shell(true))
    expect(button()).toBeNull()
  })
})

describe("AppSidebar, la segunda barra", () => {
  it("recuerda por dónde iba la lista al volver a montarse, y cada contexto lo suyo", () => {
    const list = (key: string) => (
      <SidebarProvider>
        <AppSidebar sections={[]} scrollKey={key}>módulos</AppSidebar>
      </SidebarProvider>
    )
    const content = (c: HTMLElement) => c.querySelector("[data-slot=sidebar-content][role=navigation]") as HTMLElement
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

describe("AppSidebar, la primera barra", () => {
  const sections = [
    [
      { id: "agents", label: "Agentes", icon: House, active: true, onSelect: vi.fn() },
      { id: "clients", label: "Clientes", icon: Users, badge: "3", onSelect: vi.fn() },
    ],
    [{ id: "techs", label: "Técnicos", icon: Users, onSelect: vi.fn() }],
  ]

  it("enseña el nombre de cada sección, marca la actual y separa los grupos con una línea", () => {
    const { container } = inSidebar(<AppSidebar sections={sections} />)
    const nav = screen.getByRole("navigation", { name: "Secciones" })
    expect(within(nav).getByRole("button", { name: "Agentes" }).getAttribute("aria-current")).toBe("true")
    fireEvent.click(within(nav).getByRole("button", { name: "Clientes" }))
    expect(sections[0][1].onSelect).toHaveBeenCalledOnce()
    expect(within(nav).getByText("3")).toBeTruthy()
    expect(container.querySelectorAll("[data-slot=sidebar-separator]")).toHaveLength(1)
  })

  it("sin páginas no hay segunda barra ni botón para plegarla", () => {
    const { rerender } = render(<AppShell sidebar={<AppSidebar sections={sections} title="Agentes" />}>x</AppShell>)
    expect(screen.queryByRole("button", { name: "Plegar la lista" })).toBeNull()
    rerender(<AppShell sidebar={<AppSidebar sections={sections} title="Agentes">páginas</AppSidebar>}>x</AppShell>)
    expect(screen.getByRole("button", { name: "Plegar la lista" })).toBeTruthy()
    expect(screen.getByRole("navigation", { name: "Agentes" })).toBeTruthy()
  })

  it("en el móvil, el panel se queda abierto si la sección tiene páginas y se cierra si no", () => {
    window.innerWidth = 390
    const shell = (pages?: string) => (
      <AppShell sidebar={<AppSidebar sections={sections} title="Clientes">{pages}</AppSidebar>}>x</AppShell>
    )
    const { rerender } = render(shell("páginas"))
    fireEvent.click(screen.getByRole("button", { name: "Mostrar u ocultar el menú" }))
    fireEvent.click(screen.getByRole("button", { name: "Agentes" }))
    rerender(shell("otras"))
    expect(screen.getByRole("dialog")).toBeTruthy()
    sections[0][1].onSelect.mockImplementationOnce(() => rerender(shell()))
    fireEvent.click(screen.getByRole("button", { name: "Clientes" }))
    expect(screen.queryByRole("dialog")).toBeNull()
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
          <AppSidebar sections={[]}>
            <SidebarBookmarksItem {...props} />
          </AppSidebar>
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
    expect(screen.getByRole("menuitem", { name: "Mi cuenta" }).getAttribute("href")).toBe("/ajustes")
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
