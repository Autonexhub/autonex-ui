import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { ResponsiveList, type ResponsiveListColumn } from "./responsive-list";

type Row = { id: number; name: string; amount: number | null };
const items: Row[] = [
  { id: 1, name: "Zamora", amount: 300 },
  { id: 2, name: "Ávila", amount: null },
  { id: 3, name: "barcelona", amount: 50 },
];
const columns: ResponsiveListColumn<Row>[] = [
  { key: "name", header: "Cliente", cell: (r) => r.name, sortValue: (r) => r.name },
  { key: "amount", header: "Importe", cell: (r) => String(r.amount ?? "—"), align: "right", sortValue: (r) => r.amount },
  { key: "note", header: "Nota", cell: () => "x" },
];
const order = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getAllByRole("cell")[0].textContent);

const renderList = (props: Partial<React.ComponentProps<typeof ResponsiveList<Row, number>>> = {}) =>
  render(<ResponsiveList<Row, number> items={items} columns={columns} getKey={(r) => r.id} renderCard={(r) => r.name} {...props} />);

describe("ResponsiveList: orden", () => {
  it("sin orden respeta el orden de entrada; solo las columnas con sortValue son ordenables", () => {
    renderList();
    expect(order()).toEqual(["Zamora", "Ávila", "barcelona"]);
    expect(screen.getByRole("button", { name: /Cliente/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Nota/ })).toBeNull();
  });

  it("sin control propio ordena por dentro: asc → desc → sin orden, vacíos al final", () => {
    const onSortChange = vi.fn();
    renderList({ onSortChange });
    const amount = screen.getByRole("button", { name: /Importe/ });
    fireEvent.click(amount);
    expect(order()).toEqual(["barcelona", "Zamora", "Ávila"]);
    expect(onSortChange).toHaveBeenLastCalledWith({ key: "amount", dir: "asc" });
    expect(screen.getByRole("columnheader", { name: /Importe/ }).getAttribute("aria-sort")).toBe("ascending");
    fireEvent.click(amount);
    expect(order()).toEqual(["Zamora", "barcelona", "Ávila"]);
    fireEvent.click(amount);
    expect(order()).toEqual(["Zamora", "Ávila", "barcelona"]);
    expect(onSortChange).toHaveBeenLastCalledWith(null);
  });

  it("textos en español sin tildes ni mayúsculas", () => {
    renderList();
    fireEvent.click(screen.getByRole("button", { name: /Cliente/ }));
    expect(order()).toEqual(["Ávila", "barcelona", "Zamora"]);
  });

  it("controlado: pinta el `sort` recibido y avisa del siguiente sin cambiarlo", () => {
    const onSortChange = vi.fn();
    renderList({ sort: { key: "name", dir: "desc" }, onSortChange });
    expect(order()).toEqual(["Zamora", "barcelona", "Ávila"]);
    fireEvent.click(screen.getByRole("button", { name: /Cliente/ }));
    expect(onSortChange).toHaveBeenCalledWith(null);
    expect(order()).toEqual(["Zamora", "barcelona", "Ávila"]);
  });
});

describe("ResponsiveList: fila elegida o abierta", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("en el móvil se marca igual que en la tabla, para que sus etiquetas grises se vean", () => {
    const marked = () => [...document.querySelectorAll<HTMLElement>("[data-list-item][data-state=selected]")].map((el) => el.dataset.listItem);
    const props = { selection: { selected: new Set([3]), onChange: () => {} }, activeKey: 1 };
    const { unmount } = renderList(props);
    expect(marked()).toEqual(["1", "3"]);
    unmount();

    vi.stubGlobal("innerWidth", 390);
    renderList(props);
    expect(screen.queryByRole("table")).toBeNull();
    expect(marked()).toEqual(["1", "3"]);
  });
});

describe("ResponsiveList: foco", () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([1280, 390])("al pulsar una fila con el ratón, el foco queda en ella, para volver al cerrar su detalle (%i px)", (width) => {
    vi.stubGlobal("innerWidth", width);
    let focused: Element | null = null;
    renderList({ onItemClick: () => (focused = document.activeElement), getRowLabel: (r) => r.name });
    fireEvent.click(screen.getByText("Ávila"));
    expect(focused).toBe(screen.getByRole("button", { name: "Ver detalles de Ávila" }));
  });

  it("el anillo de la última fila sigue las esquinas de la tarjeta", () => {
    renderList({ onItemClick: () => {}, getRowLabel: (r) => r.name });
    const rows = screen.getAllByRole("row").slice(1);
    expect(rows.map((row) => row.matches("[data-list-item]:last-child"))).toEqual([false, false, true]);
    expect(within(rows[2]!).getByRole("button").className).toContain("in-[[data-list-item]:last-child]:rounded-b-4xl");
  });
});
