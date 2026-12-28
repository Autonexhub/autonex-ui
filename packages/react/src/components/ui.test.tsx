import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./ui/accordion"
import { Alert, AlertAction, AlertTitle } from "./ui/alert"
import { Badge } from "./ui/badge"
import { BubbleContent } from "./ui/bubble"
import { Breadcrumb } from "./ui/breadcrumb"
import { Calendar } from "./ui/calendar"
import { ChannelBadge } from "./molecules/channel-badge"
import { DatePicker } from "./molecules/date-picker"
import { Dialog, DialogContent, DialogFooter, DialogTitle } from "./ui/dialog"
import { Command, CommandDescription, CommandGroup, CommandInput, CommandItem, CommandList } from "./ui/command"
import { Item } from "./ui/item"
import { Progress } from "./ui/progress"
import { Pagination, PaginationNext, PaginationPrevious } from "./ui/pagination"
import { Toaster, toast } from "./ui/sonner"
import { Sheet, SheetContent, SheetTitle } from "./ui/sheet"
import { Sidebar, SidebarProvider, SidebarRail, SidebarTrigger } from "./ui/sidebar"
import { Spinner } from "./ui/spinner"
import { Tabs, TabsList } from "./ui/tabs"

afterEach(cleanup)

describe("textos de serie en español", () => {
  it("diálogo, paginación y giro de carga", () => {
    render(
      <>
        <Dialog open>
          <DialogContent aria-describedby={undefined}>
            <DialogTitle>Título</DialogTitle>
            <DialogFooter showCloseButton />
          </DialogContent>
        </Dialog>
        <PaginationPrevious />
        <PaginationNext />
        <Spinner />
      </>,
    )
    expect(screen.getAllByText("Cerrar")).toHaveLength(2)
    expect(screen.getByLabelText("Ir a la página anterior").textContent).toBe("Anterior")
    expect(screen.getByLabelText("Ir a la página siguiente").textContent).toBe("Siguiente")
    expect(screen.getByLabelText("Cargando")).toBeTruthy()
  })

  it("todos se cambian desde fuera, para los demás idiomas", () => {
    render(
      <>
        <Dialog open>
          <DialogContent aria-describedby={undefined} closeLabel="Tanca">
            <DialogTitle>Títol</DialogTitle>
            <DialogFooter showCloseButton closeLabel="Tanca" />
          </DialogContent>
        </Dialog>
        <Breadcrumb aria-label="On ets" />
        <Pagination aria-label="Paginació">
          <PaginationPrevious aria-label="Ves a la pàgina anterior" text="Anterior (ca)" />
          <PaginationNext aria-label="Ves a la pàgina següent" text="Següent" />
        </Pagination>
        <ChannelBadge channel="voice" labels={{ voice: "Telèfon" }} />
        <ChannelBadge channel="voice" labels={{ voice: "Telèfon" }} showLabel={false} />
        <ChannelBadge channel="web" labels={{ voice: "Telèfon" }} />
      </>,
    )
    expect(screen.getAllByText("Tanca")).toHaveLength(2)
    expect(screen.queryByText("Cerrar")).toBeNull()
    for (const name of ["On ets", "Paginació", "Ves a la pàgina anterior", "Ves a la pàgina següent"]) expect(screen.getByLabelText(name)).toBeTruthy()
    expect(screen.getByText("Següent")).toBeTruthy()
    expect(screen.getByText("Telèfon")).toBeTruthy()
    expect(screen.getByLabelText("Telèfon")).toBeTruthy()
    expect(screen.getByText("Web")).toBeTruthy()
  })

  it("y los del menú, también en el móvil", () => {
    const menu = (
      <SidebarProvider>
        <Sidebar mobileTitle="Menú de l'app" mobileDescription="Les seccions">
          <SidebarRail label="Mostra o amaga el menú" />
        </Sidebar>
        <SidebarTrigger label="Obre el menú" />
      </SidebarProvider>
    )
    window.innerWidth = 1280
    render(menu)
    expect(screen.getByRole("button", { name: "Obre el menú" }).textContent).toBe("Obre el menú")
    expect(screen.getByTitle("Mostra o amaga el menú").getAttribute("aria-label")).toBe("Mostra o amaga el menú")
    cleanup()
    window.innerWidth = 390
    render(menu)
    fireEvent.click(screen.getByRole("button", { name: "Obre el menú" }))
    expect(screen.getByRole("dialog", { name: "Menú de l'app" })).toBeTruthy()
    expect(screen.getByText("Les seccions")).toBeTruthy()
    window.innerWidth = 1280
  })

  it("calendario, con la semana de lunes a domingo", () => {
    const { container } = render(<Calendar defaultMonth={new Date(2026, 11, 1)} />)
    expect(screen.getByText("diciembre 2026")).toBeTruthy()
    expect([...container.querySelectorAll("th")].map((th) => th.textContent)).toEqual(["lu", "ma", "mi", "ju", "vi", "sá", "do"])
    expect(screen.getByLabelText("Ir al mes siguiente")).toBeTruthy()
  })
})

describe("esquinas del calendario", () => {
  const day = (n: number) => new Date(2026, 11, n)
  const cell = (n: number) => document.querySelector(`td[data-day="2026-12-${String(n).padStart(2, "0")}"]`)!
  /** Lo que une el primer y el último día de un rango con los del medio. */
  const joinHidden = (n: number, when: string) => cell(n).className.split(" ").includes(`${when}:after:hidden`)

  it("hoy sigue redondo al elegirlo: cuadrado asomaría detrás del día, que es un círculo", () => {
    render(<Calendar mode="single" today={day(16)} selected={day(16)} />)
    expect(cell(16).className).toContain("bg-muted")
    expect(cell(16).className).not.toContain("rounded-none")
  })

  it("en medio de un rango, hoy no pinta su fondo: taparía la curva con la que acaba la semana", () => {
    render(<Calendar mode="range" today={day(13)} selected={{ from: day(9), to: day(18) }} />)
    expect(cell(13).querySelector("button")!.dataset.rangeMiddle).toBe("true")
    expect(cell(13).className.split(" ")).toContain("has-data-[range-middle=true]:bg-transparent")
  })

  it("un rango de un solo día no pinta la unión con el siguiente", () => {
    render(<Calendar mode="range" today={day(1)} selected={{ from: day(16), to: day(16) }} />)
    expect(cell(16).querySelector("button")!.dataset).toMatchObject({ rangeStart: "true", rangeEnd: "true" })
    expect(joinHidden(16, "has-[[data-range-start=true][data-range-end=true]]")).toBe(true)
  })

  it.each([
    ["sin semanas", false, "first"],
    ["con el número de semana delante", true, "nth-2"],
  ])("ni la pinta al acabar la semana, %s", (_, showWeekNumber, monday) => {
    render(<Calendar mode="range" showWeekNumber={showWeekNumber} today={day(1)} selected={{ from: day(13), to: day(21) }} />)
    expect(joinHidden(13, "last")).toBe(true)
    expect(joinHidden(21, monday)).toBe(true)
  })
})

describe("la variante que se ve está escrita en el HTML, como en los originales", () => {
  it("avisos, pestañas y paneles", () => {
    render(
      <>
        <Alert>uno</Alert>
        <Alert variant="warning">dos</Alert>
        <Tabs>
          <TabsList />
        </Tabs>
        <Sheet open>
          <SheetContent size="lg" aria-describedby={undefined}>
            <SheetTitle>Título</SheetTitle>
          </SheetContent>
        </Sheet>
      </>,
    )
    expect([...document.querySelectorAll<HTMLElement>("[data-slot=alert]")].map((a) => a.dataset.variant)).toEqual(["default", "warning"])
    expect(document.querySelector<HTMLElement>("[data-slot=tabs-list]")!.dataset.variant).toBe("default")
    expect(document.querySelector<HTMLElement>("[data-slot=sheet-content]")!.dataset.size).toBe("lg")
  })
})

describe("Badge", () => {
  it("`critical` es el rojo lleno: no se confunde con `destructive`, que es el suave", () => {
    render(<Badge variant="critical">Crítico</Badge>)
    const badge = screen.getByText("Crítico")
    expect(badge.dataset.variant).toBe("critical")
    expect(badge.className.split(" ")).toEqual(expect.arrayContaining(["bg-destructive", "text-destructive-foreground"]))
  })

  it("la gris va en blanco en una fila elegida y en la de un grupo, que son del mismo gris", () => {
    render(<Badge variant="secondary">Teléfono</Badge>)
    const { className } = screen.getByText("Teléfono")
    expect(className).toContain("in-data-[state=selected]:bg-background")
    expect(className).toContain("in-data-[slot=table-group-row]:bg-background")
  })
})

describe("Accordion", () => {
  it("el bloque que se abre no fija su alto con el que medía cerrado: se quedaría en el relleno, con el texto cortado", () => {
    render(
      <Accordion type="single" defaultValue="a">
        <AccordionItem value="a">
          <AccordionTrigger>¿Cómo se paga?</AccordionTrigger>
          <AccordionContent>En recepción</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(screen.getByText("En recepción").className).not.toContain("accordion-content-height");
  });
});

describe("Item", () => {
  it("se nota al pasar por encima también cuando es un botón, y su texto va a la izquierda", () => {
    render(
      <Item asChild>
        <button type="button">Abrir</button>
      </Item>,
    )
    expect(screen.getByRole("button").className.split(" ")).toEqual(expect.arrayContaining(["[a]:hover:bg-muted", "[button]:hover:bg-muted", "[button]:text-left"]))
  })
})

describe("Alert", () => {
  it.each([
    ["sin icono", null, "has-data-[slot=alert-action]:grid-cols-[1fr_auto]", "col-start-2"],
    ["con icono", <svg key="icono" />, "has-[>svg]:has-data-[slot=alert-action]:grid-cols-[auto_1fr_auto]", "group-has-[>svg]/alert:col-start-3"],
  ])("su botón va en una columna propia, no encima del texto, %s", (_, icon, columns, column) => {
    render(
      <Alert>
        {icon}
        <AlertTitle>No se ha podido cargar</AlertTitle>
        <AlertAction>Volver a intentarlo</AlertAction>
      </Alert>,
    )
    const action = screen.getByText("Volver a intentarlo").className.split(" ")
    expect(action).not.toContain("absolute")
    expect(action).toContain(column)
    expect(screen.getByRole("alert").className.split(" ")).toContain(columns)
  })
})

describe("Toaster", () => {
  it("su zona tiene el nombre en español", () => {
    render(<Toaster />)
    expect(screen.getByRole("region", { name: /^Avisos/ })).toBeTruthy()
  })

  it("es un `Alert` que flota: sus esquinas, entero de su color suave y sin borde", async () => {
    render(<Toaster />)
    act(() => void toast.success("Cambios guardados"))
    const box = (await screen.findByText("Cambios guardados")).closest("li")!
    expect(box.dataset.richColors).toBe("true")
    const value = (name: string) => box.closest("ol")!.style.getPropertyValue(name)
    expect(value("--border-radius")).toBe("var(--radius-2xl)")
    expect(value("--success-bg")).toContain("var(--success-soft)")
    expect(value("--success-border")).toBe("transparent")
    // `--success-text` es también una variable de sonner: con ese nombre se leería la suya, no la del tema.
    expect(value("--success-text")).toBe("var(--text-color-success)")
  })

  it("su botón lleva las esquinas de los botones", async () => {
    render(<Toaster />)
    act(() => void toast("Contacto eliminado", { action: { label: "Deshacer", onClick: () => {} } }))
    expect((await screen.findByRole("button", { name: "Deshacer" })).className).toContain("rounded-4xl!")
  })
})

describe("DatePicker", () => {
  it("de campo escribe la fecha en dd/mm/aaaa y se puede quitar", () => {
    const onChange = vi.fn()
    render(<DatePicker size="field" value="2026-11-01" onChange={onChange} clearable />)
    expect(screen.getByRole("combobox", { name: "Elegir fecha" }).textContent).toBe("01/11/2026")
    fireEvent.click(screen.getByLabelText("Quitar fecha"))
    expect(onChange).toHaveBeenCalledWith(null)
  })
})

describe("panel sin velo", () => {
  beforeEach(() => localStorage.clear())
  const width = () => screen.getByRole("dialog").style.getPropertyValue("--panel-width")
  const panel = (size?: "lg") => {
    render(
      <Sheet open modal={false}>
        <SheetContent inline size={size} aria-describedby={undefined}>
          <SheetTitle>Añadir a alguien</SheetTitle>
        </SheetContent>
      </Sheet>,
    )
    return screen.getByRole("dialog").className.split(" ")
  }

  it("mide 440 px para rellenar y 560 para leer, y en el móvil ocupa toda la pantalla", () => {
    const form = panel()
    expect(width()).toBe("440px")
    expect(form).toContain("data-[side=right]:w-full")
    expect(form).not.toContain("data-[side=right]:w-3/4")
    cleanup()
    panel("lg")
    expect(width()).toBe("560px")
  })

  it("se amplía con su botón y lo recuerda la próxima vez, sin mezclar los dos anchos", () => {
    panel()
    fireEvent.click(screen.getByRole("button", { name: "Ampliar" }))
    expect(width()).toBe("960px")
    cleanup()
    panel("lg")
    expect(width()).toBe("560px")
    cleanup()
    panel()
    expect(width()).toBe("960px")
    fireEvent.click(screen.getByRole("button", { name: "Reducir" }))
    expect(width()).toBe("440px")
  })

  it("se amplía con las flechas, sin bajar de su ancho ni pasar del máximo", () => {
    panel()
    const edge = screen.getByRole("separator", { name: "Ancho del panel" })
    fireEvent.keyDown(edge, { key: "ArrowRight" })
    expect(width()).toBe("440px")
    fireEvent.keyDown(edge, { key: "ArrowLeft" })
    expect(width()).toBe("480px")
    fireEvent.keyDown(edge, { key: "End" })
    fireEvent.keyDown(edge, { key: "ArrowLeft" })
    expect(edge.getAttribute("aria-valuenow")).toBe("960")
    fireEvent.keyDown(edge, { key: "Home" })
    expect(width()).toBe("440px")
  })

  it("no tapa la página", () => {
    panel()
    expect(document.querySelector("[data-slot=sheet-overlay]")).toBeNull()
  })
})

describe("lo que añadimos a un original", () => {
  it("`Progress` enseña la marca en su punto, y sin ella nada", () => {
    const { container, rerender } = render(<Progress value={41} mark={52} />)
    expect(container.querySelector<HTMLElement>('[data-slot="progress-mark"]')!.style.left).toBe("52%")
    rerender(<Progress value={41} />)
    expect(container.querySelector('[data-slot="progress-mark"]')).toBeNull()
  })

  it("`BubbleContent` marca la que está sonando", () => {
    const { rerender } = render(<BubbleContent active>Hola</BubbleContent>)
    expect(screen.getByText("Hola").className).toContain("border-ring")
    rerender(<BubbleContent>Hola</BubbleContent>)
    expect(screen.getByText("Hola").className).not.toMatch(/(^| )border-ring/)
  })

  it("el buscador de `Command` encuentra sin tildes", () => {
    render(
      <Command>
        <CommandInput placeholder="Buscar un centro" />
        <CommandList>
          <CommandGroup>
            <CommandItem>Málaga</CommandItem>
            <CommandItem>Sevilla</CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    )
    const search = (value: string) => fireEvent.change(screen.getByPlaceholderText("Buscar un centro"), { target: { value } })
    search("malaga")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Málaga"])
    search("SEVÍ")
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Sevilla"])
  })

  it("`CommandDescription` va con su resultado, y al leerlo se oyen los dos", () => {
    render(
      <Command label="Buscar">
        <CommandList>
          <CommandGroup>
            <CommandItem>
              <span>Clara Soler</span>
              <CommandDescription>Gimnasio Norte</CommandDescription>
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>,
    )
    expect(screen.getByRole("option", { name: "Clara Soler Gimnasio Norte" })).toBeTruthy()
  })
})
