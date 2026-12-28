import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AssistantChatsPanel, type AssistantChatsPanelProps } from "./assistant-chats-panel";

const chats = [
  { id: 1, title: "Quién cubre a Marta", author: "Ana", date: "hace 5 min" },
  { id: 2, title: "Reservas de esta semana", date: "ayer" },
];
const handlers = () => ({
  onOpenChange: vi.fn(), onQueryChange: vi.fn(), onRename: vi.fn(), onDelete: vi.fn(), onSelect: vi.fn(),
});
const panel = (props: Partial<AssistantChatsPanelProps> = {}) => {
  const on = handlers();
  render(<AssistantChatsPanel open chats={chats} query="" {...on} {...props} />);
  return on;
};
const fila = (title: string) => screen.getByRole("button", { name: title }).closest<HTMLElement>('[data-slot="item"]')!;
const abrirMenu = (title: string) =>
  act(() => void fireEvent.pointerDown(screen.getByRole("button", { name: `Opciones de ${title}` }), { button: 0, ctrlKey: false }));

describe("historial de chats", () => {
  it("cada chat dice quién lo hizo y cuándo, y se abre al pulsarlo", () => {
    const on = panel({ activeChatId: 2 });
    expect(fila("Quién cubre a Marta").textContent).toContain("Ana, hace 5 min");
    expect(fila("Reservas de esta semana").textContent).toContain("Alguien del equipo, ayer");
    expect(screen.getByRole("button", { name: "Reservas de esta semana" }).getAttribute("aria-current")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "Quién cubre a Marta" }));
    expect(on.onSelect).toHaveBeenCalledWith(1);
  });

  it("dice a la vista quién los ve y cuánto duran", () => {
    panel();
    expect(screen.getByRole("dialog").getAttribute("aria-describedby")).toBe(screen.getByText(/se eliminan a los 30 días/).id);
  });

  it("se cambia de nombre en la misma fila: Intro guarda, Escape lo deja como estaba", () => {
    const on = panel();
    abrirMenu("Quién cubre a Marta");
    fireEvent.click(screen.getByRole("menuitem", { name: "Cambiar el nombre" }));
    const campo = screen.getByRole("textbox", { name: "Nombre del chat" }) as HTMLInputElement;
    expect(campo.value).toBe("Quién cubre a Marta");
    fireEvent.change(campo, { target: { value: "  Sustituciones  " } });
    fireEvent.keyDown(campo, { key: "Enter" });
    expect(on.onRename).toHaveBeenCalledWith(1, "Sustituciones");

    abrirMenu("Reservas de esta semana");
    fireEvent.click(screen.getByRole("menuitem", { name: "Cambiar el nombre" }));
    const otro = screen.getByRole("textbox", { name: "Nombre del chat" });
    fireEvent.change(otro, { target: { value: "Otro" } });
    fireEvent.keyDown(otro, { key: "Escape" });
    expect(on.onRename).toHaveBeenCalledTimes(1);
    expect(on.onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox", { name: "Nombre del chat" })).toBeNull();
  });

  it("antes de eliminar pregunta, con el nombre del chat, y el panel sigue abierto", () => {
    const on = panel();
    abrirMenu("Quién cubre a Marta");
    fireEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    const aviso = screen.getByRole("alertdialog");
    expect(aviso.textContent).toContain("«Quién cubre a Marta»");
    expect(on.onDelete).not.toHaveBeenCalled();
    fireEvent.click(within(aviso).getByRole("button", { name: "Eliminar" }));
    expect(on.onDelete).toHaveBeenCalledWith(1);
    expect(on.onOpenChange).not.toHaveBeenCalled();
  });

  it("mientras carga, sin chats, sin resultados y si falla", () => {
    const on = handlers();
    const onRetry = vi.fn();
    const con = (props: Partial<AssistantChatsPanelProps>) => <AssistantChatsPanel open chats={[]} query="" {...on} {...props} />;
    const { rerender } = render(con({ loading: true }));
    expect(document.querySelectorAll('[data-slot="skeleton"]').length).toBeGreaterThan(0);
    expect(screen.queryByText("Todavía no hay chats")).toBeNull();
    rerender(con({}));
    expect(screen.getByText("Todavía no hay chats")).toBeTruthy();
    rerender(con({ query: "pádel" }));
    expect(screen.getByText("Ningún chat coincide con la búsqueda")).toBeTruthy();
    rerender(con({ error: true, onRetry }));
    expect(screen.getByText("No se han podido cargar los chats")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(onRetry).toHaveBeenCalled();
    rerender(con({ error: true }));
    expect(screen.queryByRole("button", { name: "Reintentar" })).toBeNull();
  });
});
