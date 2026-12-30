import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { House, Users } from "@phosphor-icons/react"
import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { SidebarProvider } from "../ui/sidebar"
import { TooltipProvider } from "../ui/tooltip"
import { AppShell } from "./app-shell"
import { AppSidebar, type AppSidebarSection } from "./app-sidebar"
import { AutonexLogo } from "./autonex-logo"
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

  it("la segunda barra se fija y se suelta con su botón, también si la app guarda el estado", () => {
    const onOpenChange = vi.fn()
    const sections = [[{ id: "crm", label: "CRM", icon: Users, active: true, pages: "páginas", onSelect: vi.fn() }]]
    const shell = (open: boolean) => (
      <AppShell open={open} onOpenChange={onOpenChange} sidebar={<AppSidebar sections={sections} />}>
        x
      </AppShell>
    )
    const { rerender } = render(shell(true))
    fireEvent.click(screen.getByRole("button", { name: "Dejar de fijar la lista" }))
    expect(onOpenChange).toHaveBeenCalledWith(false)
    rerender(shell(false))
    fireEvent.click(screen.getByRole("button", { name: "Fijar la lista" }))
    expect(onOpenChange).toHaveBeenLastCalledWith(true)
  })

  it("el botón de Rambo solo sale si se pide y se va con el panel abierto", () => {
    const onAssistantClick = vi.fn()
    const button = () => screen.queryByRole("button", { name: "Asistente" })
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

describe("AppShell, al ver el panel de otra organización", () => {
  it("lo dice arriba, con su nombre, y deja salir", () => {
    const onExit = vi.fn()
    const { rerender } = render(<AppShell impersonating={{ name: "Gimnasio Norte", onExit }}>x</AppShell>)
    expect(screen.getByRole("status").textContent).toBe("Estás viendo el panel de Gimnasio Norte")
    fireEvent.click(screen.getByRole("button", { name: "Salir" }))
    expect(onExit).toHaveBeenCalledTimes(1)
    rerender(<AppShell impersonating={{ name: "Gimnasio Norte", onExit, exiting: true }}>x</AppShell>)
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Salir" }).disabled).toBe(true)
  })

  it("con `true` solo le hace sitio, y sin nada no hay barra", () => {
    const { rerender } = render(<AppShell impersonating>x</AppShell>)
    expect(screen.queryByRole("status")).toBeNull()
    rerender(<AppShell>x</AppShell>)
    expect(screen.queryByRole("status")).toBeNull()
  })
})

describe("AppShell, al cambiar de pantalla", () => {
  // happy-dom no anima: se le dice que sí y se avisa a mano de que ha acabado.
  beforeEach(() => {
    HTMLElement.prototype.getAnimations = () => []
  })
  afterEach(() => {
    delete (HTMLElement.prototype as Partial<HTMLElement>).getAnimations
    vi.unstubAllGlobals()
  })

  const shell = (path: string, page: ReactNode, pageHref = "/contactos") => (
    <AppShell path={path} pageHref={pageHref}>
      {page}
    </AppShell>
  )
  const list = <ul key="lista">Lista</ul>
  const record = <p key="ficha">Ficha</p>
  const live = () => document.querySelector<HTMLElement>("[data-slot=app-shell-screen]")!
  const left = () => document.querySelector<HTMLElement>("[data-slot=app-shell-left-screen]")

  it("la de dentro sube sobre la que había, que se queda quieta debajo hasta que acaba", () => {
    const { rerender } = render(shell("/contactos", list))
    live().scrollTop = 300
    rerender(shell("/contactos/12", record))
    expect(live().textContent).toBe("Ficha")
    expect(live().className).toContain("animate-in")
    expect(live().scrollTop).toBe(0)
    expect(left()?.textContent).toBe("Lista")
    expect(left()?.className).not.toContain("animate-out")
    expect(left()?.hasAttribute("inert")).toBe(true)
    // Lo que acabe de moverse dentro de la página no cuenta.
    fireEvent.animationEnd(screen.getByText("Ficha"))
    expect(left()).not.toBeNull()
    fireEvent.animationEnd(live())
    expect(left()).toBeNull()
    expect(live().className).not.toContain("animate-in")
  })

  it("lleva fondo solo mientras sube: fijo, deja en negro las esquinas de abajo", () => {
    const { rerender } = render(shell("/contactos", list))
    expect(live().className).not.toContain("bg-background")
    rerender(shell("/contactos/12", record))
    expect(live().className).toContain("bg-background")
    fireEvent.animationEnd(live())
    expect(live().className).not.toContain("bg-background")
  })

  it("al volver, la que se deja baja y se va, y la lista ya está debajo", () => {
    const { rerender } = render(shell("/contactos/12", record))
    rerender(shell("/contactos", list))
    expect(live().textContent).toBe("Lista")
    expect(live().className).not.toContain("animate-in")
    expect(left()?.textContent).toBe("Ficha")
    expect(left()?.className).toContain("animate-out")
    fireEvent.animationEnd(left()!)
    expect(left()).toBeNull()
  })

  it("también si la de dentro cuelga de otra dirección, o si hay otra más adentro", () => {
    const { rerender } = render(shell("/pruebas?estado=activas", list, "/pruebas"))
    rerender(shell("/sesiones/8", record, "/pruebas"))
    expect(live().className).toContain("animate-in")
    fireEvent.animationEnd(live())
    rerender(shell("/sesiones/8/informe", <i key="informe">Informe</i>, "/pruebas"))
    expect(live().className).toContain("animate-in")
    fireEvent.animationEnd(live())
    // De una ficha a la siguiente, no.
    rerender(shell("/sesiones/9/informe", <b key="otro">Otro</b>, "/pruebas"))
    expect(left()).toBeNull()
  })

  it("ir a otra página no mueve nada, solo vuelve arriba", () => {
    const { rerender } = render(shell("/contactos", list))
    live().scrollTop = 300
    rerender(shell("/contactos/listas", record, "/contactos/listas"))
    expect(left()).toBeNull()
    expect(live().className).not.toContain("animate-in")
    expect(live().scrollTop).toBe(0)
  })

  it("abrir algo al lado, con la misma página detrás, ni mueve ni vuelve arriba", () => {
    const { rerender } = render(shell("/contactos", list))
    live().scrollTop = 300
    rerender(shell("/contactos/12", <ul key="lista">Lista y panel</ul>))
    expect(left()).toBeNull()
    expect(live().scrollTop).toBe(300)
  })

  it("con menos movimiento cambia sin más", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce"), addEventListener() {}, removeEventListener() {} }))
    const { rerender } = render(shell("/contactos", list))
    rerender(shell("/contactos/12", record))
    expect(left()).toBeNull()
    expect(live().className).not.toContain("animate-in")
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

describe("AppSidebar, la segunda barra al pasar por una sección", () => {
  const onOpenChange = vi.fn()
  const onSelect = vi.fn()
  const sections = (active: string): AppSidebarSection[][] => [
    [
      { id: "inbox", label: "Bandeja", icon: House, active: active === "inbox", onSelect },
      {
        id: "clients",
        label: "Clientes",
        icon: Users,
        active: active === "clients",
        onSelect,
        pages: (
          <>
            <input aria-label="Buscar" />
            <a href="#contactos">Contactos</a>
          </>
        ),
      },
      {
        id: "agents",
        label: "Agentes",
        title: "Agentes de voz",
        icon: House,
        active: active === "agents",
        onSelect,
        pages: <a href="#pruebas">Pruebas</a>,
      },
    ],
  ]
  const shell = (active: string, open: boolean) =>
    render(
      <AppShell open={open} onOpenChange={onOpenChange} sidebar={<AppSidebar sections={sections(active)} />}>
        <button type="button">La página</button>
      </AppShell>,
    ).container
  const section = (name: string) => screen.getByRole("button", { name })
  const page = () => screen.getByRole("button", { name: "La página" })
  const list = () => document.querySelector("[data-slot=app-sidebar-pages]") as HTMLElement
  const move = (from: HTMLElement, to: HTMLElement) => fireEvent.mouseOut(from, { relatedTarget: to })
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms))

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
  })
  afterEach(() => void vi.useRealTimers())

  it("sin fijar, sale al pasar el ratón y se va al salir, con un respiro en los dos sentidos", () => {
    shell("clients", false)
    expect(list().dataset.state).toBe("closed")
    expect(section("Clientes").getAttribute("aria-expanded")).toBe("false")
    move(page(), section("Clientes"))
    wait(99)
    expect(list().dataset.state).toBe("closed")
    wait(1)
    expect(list().dataset.state).toBe("floating")
    expect(section("Clientes").getAttribute("aria-expanded")).toBe("true")
    move(section("Clientes"), page())
    wait(249)
    expect(list().dataset.state).toBe("floating")
    wait(1)
    expect(list().dataset.state).toBe("closed")
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("del menú a la lista se pasa sin que se cierre, aunque se roce otra sección", () => {
    shell("inbox", false)
    move(page(), section("Clientes"))
    wait(100)
    move(section("Clientes"), section("Agentes"))
    wait(60)
    move(section("Agentes"), screen.getByRole("link", { name: "Contactos" }))
    wait(1000)
    expect(within(list()).getByRole("heading", { name: "Clientes" })).toBeTruthy()
  })

  it("cada sección enseña las suyas, y la que no tiene no enseña nada", () => {
    shell("clients", false)
    move(page(), section("Clientes"))
    wait(100)
    move(section("Clientes"), section("Agentes"))
    wait(100)
    expect(within(list()).getByRole("heading", { name: "Agentes de voz" })).toBeTruthy()
    expect(screen.getByRole("link", { name: "Pruebas" })).toBeTruthy()
    move(section("Agentes"), section("Bandeja"))
    wait(100)
    expect(list().dataset.state).toBe("closed")
    expect(section("Bandeja").hasAttribute("aria-expanded")).toBe(false)
  })

  it("fijada, enseña las de otra sección mientras se está encima y vuelve a las suyas, con lo que hubiera escrito", () => {
    shell("clients", true)
    expect(list().dataset.state).toBe("pinned")
    fireEvent.change(screen.getByLabelText("Buscar"), { target: { value: "lucía" } })
    move(page(), section("Agentes"))
    wait(100)
    expect(list().dataset.state).toBe("pinned")
    expect(within(list()).getByRole("heading", { name: "Agentes de voz" })).toBeTruthy()
    move(section("Agentes"), page())
    wait(250)
    expect(within(list()).getByRole("heading", { name: "Clientes" })).toBeTruthy()
    expect((screen.getByLabelText("Buscar") as HTMLInputElement).value).toBe("lucía")
  })

  it("soltarla la quita aunque el ratón siga encima", () => {
    onOpenChange.mockImplementationOnce(() => rerender(tree(false)))
    const tree = (open: boolean) => (
      <AppShell open={open} onOpenChange={onOpenChange} sidebar={<AppSidebar sections={sections("clients")} />}>
        <button type="button">La página</button>
      </AppShell>
    )
    const { rerender } = render(tree(true))
    move(page(), section("Clientes"))
    wait(100)
    move(section("Clientes"), section("Dejar de fijar la lista"))
    fireEvent.click(section("Dejar de fijar la lista"))
    expect(list().dataset.state).toBe("closed")
  })

  it("ir a una página, o pulsar fuera, la cierra sin fijarla", () => {
    shell("inbox", false)
    move(page(), section("Clientes"))
    wait(100)
    fireEvent.click(screen.getByRole("link", { name: "Contactos" }))
    expect(list().dataset.state).toBe("closed")
    move(page(), section("Agentes"))
    wait(100)
    fireEvent.mouseDown(screen.getByRole("link", { name: "Pruebas" }))
    expect(list().dataset.state).toBe("floating")
    fireEvent.mouseDown(page())
    expect(list().dataset.state).toBe("closed")
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  it("con el teclado: sale al llegar a la sección, la flecha entra en ella y Escape devuelve a la sección", () => {
    shell("inbox", false)
    act(() => section("Clientes").focus())
    fireEvent.keyUp(section("Clientes"), { key: "Tab" })
    expect(list().dataset.state).toBe("floating")
    fireEvent.keyDown(section("Clientes"), { key: "ArrowRight" })
    expect(document.activeElement).toBe(screen.getByLabelText("Buscar"))
    fireEvent.keyDown(document.activeElement!, { key: "Escape" })
    expect(list().dataset.state).toBe("closed")
    expect(document.activeElement).toBe(section("Clientes"))
  })

  it("con el teclado, salir de las dos barras la cierra", () => {
    shell("inbox", false)
    act(() => section("Clientes").focus())
    fireEvent.keyUp(section("Clientes"), { key: "Tab" })
    act(() => screen.getByRole("link", { name: "Contactos" }).focus())
    wait(0)
    expect(list().dataset.state).toBe("floating")
    act(() => page().focus())
    wait(0)
    expect(list().dataset.state).toBe("closed")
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

  it("sin páginas no hay segunda barra ni botón para fijarla", () => {
    const { rerender } = render(<AppShell sidebar={<AppSidebar sections={sections} title="Agentes" />}>x</AppShell>)
    expect(screen.queryByRole("button", { name: "Dejar de fijar la lista" })).toBeNull()
    rerender(<AppShell sidebar={<AppSidebar sections={sections} title="Agentes">páginas</AppSidebar>}>x</AppShell>)
    expect(screen.getByRole("button", { name: "Dejar de fijar la lista" })).toBeTruthy()
    expect(screen.getByRole("navigation", { name: "Agentes" })).toBeTruthy()
  })

  it("mientras carga, siluetas en las dos barras: ni secciones ni páginas que pulsar", () => {
    const bars = (loading: boolean, open = true) => (
      <AppShell open={open} onOpenChange={vi.fn()} sidebar={<AppSidebar loading={loading} sections={loading ? [] : sections}>{!loading && "páginas"}</AppSidebar>}>
        x
      </AppShell>
    )
    const { container, rerender } = render(bars(true))
    const nav = screen.getByRole("navigation", { name: "Secciones" })
    const silhouettes = () => container.querySelectorAll('[data-slot="app-sidebar"] [data-slot="skeleton"]').length
    expect(nav.getAttribute("aria-busy")).toBe("true")
    expect(within(nav).queryByRole("button")).toBeNull()
    expect(silhouettes()).toBeGreaterThan(10)
    expect(container.querySelector('[data-slot="app-sidebar-pages"]')?.getAttribute("data-state")).toBe("pinned")
    expect(screen.queryByRole("button", { name: "Dejar de fijar la lista" })).toBeNull()
    rerender(bars(true, false))
    expect(container.querySelector('[data-slot="app-sidebar-pages"]')).toBeNull()
    rerender(bars(false))
    expect(silhouettes()).toBe(0)
    expect(nav.getAttribute("aria-busy")).toBeNull()
    expect(screen.getByRole("button", { name: "Agentes" })).toBeTruthy()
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

describe("AutonexLogo", () => {
  it("se lee «Autonex» y toma el color del texto, en claro y en oscuro", () => {
    render(<AutonexLogo className="h-6" />)
    const logo = screen.getByRole("img", { name: "Autonex" })
    expect(logo.getAttribute("fill")).toBe("currentColor")
    expect(logo.querySelectorAll("path").length).toBeGreaterThan(0)
    expect(logo.querySelector("[fill], [style], [class]")).toBeNull()
  })
})
