import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { PropSelect } from "./prop-select";
import { PersonAvatar } from "./person-avatar";
import { TagChip } from "./tag-chip";

const people = [
  { id: 1, label: "Ana López", group: "Recepción", person: { name: "Ana López" } },
  { id: 2, label: "Luis Gil", group: "Dirección", person: { name: "Luis Gil", avatar_url: "https://example.com/l.png" } },
];

describe("PropSelect", () => {
  it("sin onChange es solo lectura", () => {
    render(<PropSelect value={null} options={people} emptyLabel="Sin responsable" ariaLabel="Cambiar responsable" />);
    expect(screen.getByText("Sin responsable")).toBeTruthy();
    expect(screen.queryByLabelText("Cambiar responsable")).toBeNull();
  });

  it("sin caja, el texto que no cabe acaba en puntos suspensivos, se pueda cambiar o no", () => {
    // El recorte va en el propio texto: en el botón, que coloca con flex, cortaría a secas.
    const { rerender } = render(<PropSelect value={null} options={people} emptyLabel="Sin departamento" />);
    expect(screen.getByText("Sin departamento").classList).toContain("truncate");
    rerender(<PropSelect value={people[0]} options={people} onChange={() => {}} emptyLabel="Sin departamento" ariaLabel="Responsable" />);
    expect(screen.getByLabelText("Responsable")).not.toBe(screen.getByText("Ana López"));
    expect(screen.getByText("Ana López").classList).toContain("truncate");
  });

  it("abre el menú, agrupa y elige", () => {
    const onChange = vi.fn();
    render(<PropSelect value={{ id: 1, label: "Ana López" }} options={people} onChange={onChange} emptyLabel="Sin responsable" ariaLabel="Cambiar responsable" />);
    fireEvent.click(screen.getByLabelText("Cambiar responsable"));
    expect(screen.getByText("Dirección")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Buscar…")).toBeNull();
    fireEvent.click(screen.getByText("Luis Gil"));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("en el menú, una opción larga se lee en dos líneas", () => {
    const long = "Monitor de actividades dirigidas y de sala, turno de tarde"
    render(<PropSelect value={null} options={[{ id: 1, label: long }]} onChange={() => {}} emptyLabel="Sin puesto" ariaLabel="Puesto" />);
    fireEvent.click(screen.getByLabelText("Puesto"));
    expect(screen.getByText(long).classList).toContain("line-clamp-2");
    expect(screen.getByText(long).classList).not.toContain("truncate");
  });

  it("sin ninguna opción lo dice una vez", async () => {
    render(<PropSelect value={null} options={[]} onChange={() => {}} allowEmpty={false} emptyLabel="Elige un centro" ariaLabel="Centro" />);
    fireEvent.click(screen.getByLabelText("Centro"));
    await waitFor(() => expect(screen.getByRole("status").textContent).toBe("No hay opciones"));
    expect(screen.getAllByText("No hay opciones")).toHaveLength(1);
  });

  it("en un formulario, su etiqueta lo abre y se puede marcar como no válido", () => {
    render(
      <>
        <label htmlFor="centro">Centro</label>
        <PropSelect id="centro" size="field" value={null} options={people} onChange={() => {}} emptyLabel="Elige un centro" ariaLabel="Centro" aria-invalid aria-describedby="falta" />
        <p id="falta">Elige uno</p>
      </>,
    );
    const field = screen.getByRole("combobox", { name: "Centro" });
    expect(field.id).toBe("centro");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-describedby")).toBe("falta");
  });

  it("una opción apagada no se elige y su motivo se lee sin apagar", () => {
    const onChange = vi.fn();
    const clients = [
      { id: 1, label: "Gimnasio Norte", disabled: true, hint: "Le falta el NIF" },
      { id: 2, label: "Clínica Azul" },
    ];
    render(<PropSelect value={null} options={clients} onChange={onChange} emptyLabel="Sin cliente" ariaLabel="Cliente" />);
    fireEvent.click(screen.getByLabelText("Cliente"));
    const off = screen.getByRole("option", { name: /Gimnasio Norte/ });
    expect(off.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(off);
    expect(onChange).not.toHaveBeenCalled();
    // El original apaga la fila entera, motivo incluido: aquí solo el nombre.
    expect(off.className).not.toContain("data-disabled:opacity-50");
    expect(screen.getByText("Gimnasio Norte").closest(".opacity-50")).toBeTruthy();
    expect(screen.getByText("Le falta el NIF").closest(".opacity-50")).toBeNull();
    expect(screen.getByText("Clínica Azul").closest(".opacity-50")).toBeNull();
  });

  it("buscador con más de 7 opciones y acciones al pie", () => {
    const onManage = vi.fn();
    const many = Array.from({ length: 9 }, (_, i) => ({ id: `c${i}`, label: `Categoría ${i}`, color: "var(--chart-1)" }));
    render(
      <PropSelect value={null} options={many} onChange={() => {}} emptyLabel="Sin categoría" ariaLabel="Cambiar categoría"
        actions={[{ label: "Gestionar categorías", onSelect: onManage }]} />,
    );
    fireEvent.click(screen.getByLabelText("Cambiar categoría"));
    expect(screen.getByPlaceholderText("Buscar…")).toBeTruthy();
    fireEvent.click(screen.getByText("Gestionar categorías"));
    expect(onManage).toHaveBeenCalled();
  });
});

describe("PersonAvatar", () => {
  it("iniciales de respaldo y hueco sin asignar", () => {
    render(<><PersonAvatar person={{ name: "Ana López" }} /><PersonAvatar person={null} /></>);
    expect(screen.getByText("AL")).toBeTruthy();
    expect(screen.getByLabelText("Sin asignar")).toBeTruthy();
  });
});

describe("TagChip", () => {
  it("punto de color, vacío y aspa", () => {
    const onRemove = vi.fn();
    const { rerender } = render(<TagChip label="Facturación" color="#f00" onRemove={onRemove} />);
    fireEvent.click(screen.getByLabelText("Quitar Facturación"));
    expect(onRemove).toHaveBeenCalled();
    rerender(<TagChip emptyLabel="Sin categoría" />);
    expect(screen.getByText("Sin categoría")).toBeTruthy();
  });

  it("con onClick es un botón", () => {
    const onClick = vi.fn();
    render(<TagChip label="Citas" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onClick).toHaveBeenCalled();
  });
});

describe("PropSelect en un formulario (size=\"field\")", () => {
  const props = { options: [{ id: 1, label: "Piscina" }], value: null, emptyLabel: "Sin familia", ariaLabel: "Familia", size: "field" } as const

  it("es un campo igual que un Select, con el texto en gris si no hay nada elegido", () => {
    render(<PropSelect {...props} onChange={() => {}} />)
    const field = screen.getByLabelText("Familia")
    expect(field.dataset.slot).toBe("combobox-trigger")
    expect(field.hasAttribute("data-placeholder")).toBe(true)
    expect(field.className).toContain("bg-input/50")
  })

  it("desactivado sigue siendo un campo", () => {
    render(<PropSelect {...props} onChange={() => {}} disabled />)
    expect((screen.getByLabelText("Familia") as HTMLButtonElement).disabled).toBe(true)
  })
})

describe("PropSelect que deja crear", () => {
  const open = (onCreate: (name: string) => Promise<number> = async () => 7, create = {}, typed = "") => {
    const onChange = vi.fn()
    const outer = vi.fn((e: React.FormEvent) => e.preventDefault())
    const row = vi.fn()
    render(
      <form onSubmit={outer} onClick={row}>
        <PropSelect<number> value={null} options={[{ id: 1, label: "Piscina" }]} onChange={onChange} emptyLabel="Sin familia" ariaLabel="Familia" size="field"
          create={{ label: "Crear familia…", title: "Nueva familia", submitLabel: "Crear familia", onCreate, ...create }} />
      </form>,
    )
    fireEvent.click(screen.getByLabelText("Familia"))
    if (typed) fireEvent.input(screen.getByRole("combobox", { name: "Buscar…" }), { target: { value: typed }, inputType: "insertText" })
    fireEvent.click(screen.getByText("Crear familia…"))
    const submit = screen.getByRole("button", { name: "Crear familia" }) as HTMLButtonElement
    return { onChange, outer, row, submit, name: screen.getByRole("textbox") as HTMLInputElement }
  }

  it("pide el nombre en el mismo menú, sin otra ventana y con el cursor puesto", () => {
    const { name } = open()
    expect(screen.queryByRole("listbox")).toBeNull()
    expect(document.querySelector("[data-slot=dialog-content]")).toBeNull()
    expect(name.closest("[data-slot=combobox-content]")).not.toBeNull()
    expect(name.labels![0]!.textContent).toBe("Nueva familia")
    expect(document.activeElement).toBe(name)
  })

  it("con `nameLabel`, el campo dice qué se escribe", () => {
    const { name } = open(undefined, { nameLabel: "Correo electrónico" })
    expect(name.labels![0]!.textContent).toBe("Correo electrónico")
    expect(screen.getByText("Nueva familia")).toBeTruthy()
  })

  it("la crea y la deja elegida, sin enviar el formulario de fuera ni pulsar la fila", async () => {
    const onCreate = vi.fn(async () => 7)
    const { onChange, outer, row, submit, name } = open(onCreate)
    expect(submit.disabled).toBe(true)
    fireEvent.change(name, { target: { value: " Pádel " } })
    fireEvent.click(name)
    fireEvent.submit(name.form!)
    await waitFor(() => expect(onChange).toHaveBeenCalledWith(7))
    expect(onCreate).toHaveBeenCalledWith("Pádel")
    expect(outer).not.toHaveBeenCalled()
    expect(row).not.toHaveBeenCalled()
    await waitFor(() => expect(screen.queryByText("Nueva familia")).toBeNull())
    expect(screen.getByLabelText("Familia").getAttribute("aria-expanded")).toBe("false")
  })

  it("empieza con lo que se buscaba", () => {
    const { name, submit } = open(undefined, {}, "Pádel")
    expect(name.value).toBe("Pádel")
    expect(submit.disabled).toBe(false)
  })

  it.each([
    ["Cancelar", () => fireEvent.click(screen.getByRole("button", { name: "Cancelar" }))],
    ["Escape", () => fireEvent.keyDown(screen.getByRole("textbox"), { key: "Escape" })],
  ])("%s vuelve a la lista, con su teclado", async (_, back) => {
    const { onChange } = open()
    back()
    expect(await screen.findByRole("option", { name: "Piscina" })).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole("combobox", { name: "Buscar…" }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it("si falla, sigue abierto con lo escrito", async () => {
    const { onChange, submit, name } = open(async () => { throw new Error("no") })
    fireEvent.change(name, { target: { value: "Pádel" } })
    fireEvent.submit(name.form!)
    await waitFor(() => expect(submit.disabled).toBe(false))
    expect(onChange).not.toHaveBeenCalled()
    expect(name.value).toBe("Pádel")
  })
})
