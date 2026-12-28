import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditableNameTable, type EditableNameTableProps, type NamedItem } from "./editable-name-table";

afterEach(cleanup);

const setup = (props: Partial<EditableNameTableProps<NamedItem>> = {}) => {
  const on = {
    onCreateOpenChange: vi.fn(),
    onCreate: vi.fn(async () => {}),
    onRename: vi.fn(async () => {}),
    onDelete: vi.fn(async () => {}),
  };
  render(
    <EditableNameTable
      items={[{ id: 1, name: "General" }, { id: 2, name: "Abonado" }]}
      noun="tarifa"
      createOpen={false}
      deleteDescription={(x) => `Se eliminará «${x.name}».`}
      emptyIcon={null}
      emptyTitle="Todavía no hay tarifas"
      emptyDescription=""
      namePlaceholder="Ej: Abonado"
      canDelete={(x) => x.id !== 1}
      {...on}
      {...props}
    />,
  );
  return on;
};

describe("EditableNameTable", () => {
  it("cada fila se edita también con el teclado: tiene su botón con nombre", () => {
    const on = setup();
    fireEvent.click(screen.getByRole("button", { name: "Editar Abonado" }));
    const input = screen.getByRole("textbox", { name: "Nombre de la tarifa" }) as HTMLInputElement;
    expect(input.value).toBe("Abonado");
    fireEvent.change(input, { target: { value: "Socio" } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(on.onRename).toHaveBeenCalledWith({ id: 2, name: "Abonado" }, "Socio");
  });

  it("la papelera pide confirmación sin abrir la edición, y se bloquea si no se puede eliminar", () => {
    const on = setup();
    expect(screen.getByRole("button", { name: "Eliminar General" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Eliminar Abonado" }));
    expect(screen.queryByRole("textbox")).toBeNull();
    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("Se eliminará «Abonado».");
    fireEvent.click(within(dialog).getByRole("button", { name: "Eliminar" }));
    expect(on.onDelete).toHaveBeenCalledWith({ id: 2, name: "Abonado" });
  });

  it("vacía ofrece crear la primera", () => {
    const on = setup({ items: [] });
    fireEvent.click(screen.getByRole("button", { name: "Nueva tarifa" }));
    expect(on.onCreateOpenChange).toHaveBeenCalledWith(true);
  });
});
