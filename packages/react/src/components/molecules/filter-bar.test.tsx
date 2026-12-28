import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import {
  FILTER_NULL,
  FilterBar,
  type FilterBarProps,
  applyLocalFilters,
  groupItems,
  resolveDateRange,
  type FilterBarState,
  type FilterField,
} from "./filter-bar";

const status: FilterField = {
  key: "status",
  label: "Estado",
  options: [
    { value: "open", label: "Abierta" },
    { value: "closed", label: "Cerrada" },
  ],
};
const city: FilterField = {
  key: "city",
  label: "Ciudad",
  options: ["Madrid", "Sevilla", "Valencia", "Bilbao", "Málaga", "Zaragoza", "Murcia", "Palma"].map((c) => ({ value: c, label: c })),
};

function Harness({ initial, fields = [status, city], onChangeSpy, ...props }: {
  initial: FilterBarState;
  fields?: FilterField[];
  onChangeSpy?: (s: FilterBarState) => void;
} & Partial<FilterBarProps>) {
  const [state, setState] = useState(initial);
  return (
    <FilterBar
      {...props}
      fields={fields}
      value={state}
      onChange={(s) => { onChangeSpy?.(s); setState(s); }}
    />
  );
}

describe("FilterBar", () => {
  it("muestra lo filtrado como píldoras y el aspa lo quita", () => {
    const spy = vi.fn();
    render(<Harness initial={{ values: { status: ["open"] }, query: "ana" }} onChangeSpy={spy} />);
    expect(screen.getByText("Estado: Abierta")).toBeTruthy();
    expect(screen.getByText("Búsqueda: «ana»")).toBeTruthy();
    fireEvent.click(screen.getByLabelText("Quitar Estado: Abierta"));
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ values: { status: [] } }));
    expect(screen.queryByText("Estado: Abierta")).toBeNull();
  });

  it("Limpiar todo vacía valores, búsqueda y fecha, y aplica las píldoras propias", () => {
    const spy = vi.fn();
    type S = FilterBarState & { recurring?: boolean };
    function WithExtra() {
      const [state, setState] = useState<S>({ values: { status: ["open"] }, query: "x", recurring: true, sort: "new" });
      return (
        <FilterBar<S>
          fields={[status]}
          value={state}
          onChange={(s) => { spy(s); setState(s); }}
          extraChips={state.recurring ? [{ id: "recurring", label: "Recurrentes", clear: (s) => ({ ...s, recurring: undefined }) }] : []}
        />
      );
    }
    render(<WithExtra />);
    expect(screen.getByText("Recurrentes")).toBeTruthy();
    fireEvent.click(screen.getByText("Limpiar todo"));
    expect(spy).toHaveBeenLastCalledWith({ values: {}, query: undefined, dateRange: { preset: "all" }, recurring: undefined, sort: "new" });
  });

  it("pulsar una píldora reabre su filtro", () => {
    render(<Harness initial={{ values: { status: ["open"] } }} />);
    expect(screen.queryByText("Cerrada")).toBeNull();
    fireEvent.click(screen.getByLabelText("Cambiar Estado: Abierta"));
    expect(screen.getByText("Cerrada")).toBeTruthy();
  });

  it("el botón reserva el hueco del contador (no se mueve al marcar)", () => {
    render(<Harness initial={{ values: {} }} />);
    const button = screen.getByText("Estado").closest("button")!;
    expect(button.querySelector(".invisible")).toBeTruthy();
  });

  it("buscador solo con más de 7 opciones", () => {
    render(<Harness initial={{ values: {} }} />);
    fireEvent.click(screen.getByText("Estado").closest("button")!);
    expect(screen.queryByPlaceholderText("Buscar estado…")).toBeNull();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    fireEvent.click(screen.getByText("Ciudad").closest("button")!);
    expect(screen.getByPlaceholderText("Buscar ciudad…")).toBeTruthy();
  });

  const kind: FilterField = { key: "kind", label: "Tipo", options: [{ value: "a", label: "Avería" }] };
  const dateFields = [{ value: "at", label: "Creada" }];

  it("en la fila va el primer filtro y el resto, con la fecha, en «Más filtros»", () => {
    render(<Harness initial={{ values: {} }} fields={[status, city, kind]} dateFields={dateFields} />);
    expect(screen.getAllByRole("button").map((b) => b.textContent?.replace(/\d+$/, ""))).toEqual(["Estado", "Más filtros"]);
    fireEvent.click(screen.getByRole("button", { name: /Más filtros/ }));
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Ciudad", "Tipo", "Fecha"]);
  });

  it("si solo sobra un filtro, va en la fila; `inlineLimit` deja más a la vista", () => {
    const { unmount } = render(<Harness initial={{ values: {} }} fields={[status]} dateFields={dateFields} />);
    expect(screen.queryByRole("button", { name: /Más filtros/ })).toBeNull();
    expect(screen.getByRole("button", { name: /Fecha/ })).toBeTruthy();
    unmount();
    render(<Harness initial={{ values: {} }} fields={[status, city, kind]} dateFields={dateFields} inlineLimit={2} />);
    expect(screen.getByRole("button", { name: /Ciudad/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Tipo/ })).toBeNull();
  });

  it("dentro de «Más filtros» se elige la fecha, y su píldora la vuelve a abrir", () => {
    const spy = vi.fn();
    render(<Harness initial={{ values: {} }} fields={[status, city, kind]} dateFields={dateFields} onChangeSpy={spy} />);
    fireEvent.click(screen.getByRole("button", { name: /Más filtros/ }));
    fireEvent.click(screen.getByRole("option", { name: "Fecha" }));
    fireEvent.click(screen.getByRole("option", { name: "Hoy" }));
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ dateField: "at", dateRange: { preset: "today" } }));
    expect(screen.queryByRole("option")).toBeNull();
    fireEvent.click(screen.getByLabelText("Cambiar Creada: Hoy"));
    expect(screen.getByRole("option", { name: "Hoy" }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(screen.getByRole("option", { name: "Tipo" })).toBeTruthy();
  });

  const sorts = [{ value: "new", label: "Más recientes" }, { value: "old", label: "Más antiguas" }];

  it("«Vista» junta agrupar y orden", () => {
    const spy = vi.fn();
    render(
      <Harness
        initial={{ values: {}, sort: "new" }}
        fields={[status]}
        groupBys={[{ value: "owner", label: "Responsable" }]}
        sorts={sorts}
        onChangeSpy={spy}
      />,
    );
    expect(screen.queryByRole("button", { name: /Agrupar|Orden/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Vista" }));
    const pick = (section: string, option: string) => fireEvent.click(within(screen.getByRole("group", { name: section })).getByRole("option", { name: option }));
    pick("Agrupar", "Responsable");
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ groupBy: "owner" }));
    pick("Agrupar", "Responsable");
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ groupBy: undefined }));
    pick("Orden", "Más antiguas");
    pick("Orden", "Más antiguas"); // el orden no se puede quitar
    expect(spy).toHaveBeenLastCalledWith(expect.objectContaining({ sort: "old" }));
  });

  it("con una sola cosa que elegir, el botón lleva su nombre y no «Vista»", () => {
    render(<Harness initial={{ values: {}, sort: "new" }} fields={[status]} sorts={sorts} />);
    expect(screen.queryByRole("button", { name: "Vista" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Orden: Más recientes" }));
    expect(screen.getByRole("option", { name: "Más antiguas" })).toBeTruthy();
  });

  it("disabled deshabilita los controles", () => {
    render(<FilterBar fields={[status]} value={{ values: {} }} onChange={() => {}} disabled />);
    expect((screen.getByText("Estado").closest("button") as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByPlaceholderText("Buscar…") as HTMLInputElement).disabled).toBe(true);
  });
});

describe("resolveDateRange", () => {
  const now = new Date(2026, 10, 25, 10, 0); // miércoles 25/11/2026
  it("presets en fecha local", () => {
    expect(resolveDateRange({ preset: "today" }, now)).toEqual({ from: "2026-11-25", to: "2026-11-25" });
    expect(resolveDateRange({ preset: "yesterday" }, now)).toEqual({ from: "2026-11-24", to: "2026-11-24" });
    expect(resolveDateRange({ preset: "last_7d" }, now)).toEqual({ from: "2026-11-19", to: "2026-11-25" });
    expect(resolveDateRange({ preset: "last_30d" }, now)).toEqual({ from: "2026-10-27", to: "2026-11-25" });
    expect(resolveDateRange({ preset: "this_month" }, now)).toEqual({ from: "2026-11-01", to: "2026-11-30" });
    expect(resolveDateRange({ preset: "last_month" }, now)).toEqual({ from: "2026-10-01", to: "2026-10-31" });
    expect(resolveDateRange({ preset: "last_12m" }, now)).toEqual({ from: "2025-11-25", to: "2026-11-25" });
    expect(resolveDateRange({ preset: "this_year" }, now)).toEqual({ from: "2026-01-01", to: "2026-12-31" });
    expect(resolveDateRange({ preset: "custom", from: "2026-01-01" }, now)).toEqual({ from: "2026-01-01", to: undefined });
    expect(resolveDateRange({ preset: "all" }, now)).toEqual({});
  });
});

describe("applyLocalFilters / groupItems", () => {
  const items = [
    { id: 1, status: "open", tags: ["a"], name: "Ana", at: "2026-11-25T10:00:00" },
    { id: 2, status: null, tags: [], name: "Luis", at: "2026-10-02" },
    { id: 3, status: "closed", tags: ["b", "a"], name: "Marta", at: null },
  ];
  const adapters = {
    getFieldValue: (i: (typeof items)[number], k: string) => (k === "tags" ? i.tags : i.status),
    getDate: (i: (typeof items)[number]) => i.at,
    search: (i: (typeof items)[number]) => i.name,
  };
  it("valores, Sin …, arrays, búsqueda y fecha", () => {
    const ids = (s: FilterBarState) => applyLocalFilters(items, s, adapters).map((i) => i.id);
    expect(ids({ values: { status: ["open"] } })).toEqual([1]);
    expect(ids({ values: { status: [FILTER_NULL] } })).toEqual([2]);
    expect(ids({ values: { status: ["open", FILTER_NULL] } })).toEqual([1, 2]);
    expect(ids({ values: { tags: ["a"] } })).toEqual([1, 3]);
    expect(ids({ values: {}, query: "MAR" })).toEqual([3]);
    expect(ids({ values: {}, dateField: "at", dateRange: { preset: "custom", from: "2026-11-01", to: "2026-11-30" } })).toEqual([1]);
  });
  it("se busca sin tildes ni mayúsculas, estén en lo escrito o en la lista", () => {
    const names = ["José García", "Jose Garcia", "Begoña Núñez"];
    const found = (query: string) => applyLocalFilters(names, { values: {}, query }, { getFieldValue: () => null, search: (n) => n });
    expect(found("garcia")).toEqual(["José García", "Jose Garcia"]);
    expect(found("JOSÉ")).toEqual(["José García", "Jose Garcia"]);
    expect(found("nunez")).toEqual(["Begoña Núñez"]);
  });
  it("agrupa en orden de aparición", () => {
    const g = groupItems(items, "status", (i) => ({ key: i.status ?? "none", label: i.status ?? "—" }));
    expect(g.map((x) => [x.key, x.items.length])).toEqual([["open", 1], ["none", 1], ["closed", 1]]);
    expect(groupItems(items, undefined, () => ({ key: "", label: "" }))[0].items).toHaveLength(3);
  });
});
