import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FileCard, type DriveFile } from "./drive";

afterEach(cleanup);

const file: DriveFile = {
  id: 1,
  original_name: "Tarifas.pdf",
  storage_key: "a",
  mime_type: "application/pdf",
  file_size: 1_258_291,
  updated_at: "2020-03-05T10:00:00Z",
};

describe("FileCard", () => {
  it("escribe el tamaño con el número en español y sin decimal de más", () => {
    const { rerender } = render(<FileCard type="file" onOpen={() => {}} item={file} />);
    expect(screen.getByText("1,2 MB")).toBeTruthy();
    expect(screen.getByText("5 mar 2020")).toBeTruthy();
    rerender(<FileCard type="file" onOpen={() => {}} item={{ ...file, file_size: 2048 }} />);
    expect(screen.getByText("2 KB")).toBeTruthy();
  });

  it("se abre también con el teclado y el clic derecho enseña el mismo menú que los tres puntos", () => {
    const on = { onOpen: vi.fn(), onRename: vi.fn(), onDownload: vi.fn(), onShare: vi.fn(), onDelete: vi.fn() };
    render(<FileCard type="file" item={file} {...on} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir Tarifas.pdf" }));
    expect(on.onOpen).toHaveBeenCalledWith(file);

    const items = () => screen.getAllByRole("menuitem").map((i) => i.textContent);
    const all = ["Abrir", "Renombrar", "Descargar", "Compartir", "Eliminar"];
    fireEvent.keyDown(screen.getByRole("button", { name: "Acciones de Tarifas.pdf" }), { key: "Enter" });
    expect(items()).toEqual(all);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });

    fireEvent.contextMenu(screen.getByText("Tarifas.pdf"));
    expect(items()).toEqual(all);
    fireEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    expect(on.onDelete).toHaveBeenCalledWith(file);
  });
});
