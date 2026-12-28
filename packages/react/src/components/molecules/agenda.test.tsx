import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgendaExceptions } from "./agenda-exceptions";
import { GoogleCalendarCard, type GoogleCalendarEntry } from "./google-calendar-card";
import { PeriodNav } from "./period-nav";

describe("días especiales", () => {
  const items = [
    { date: "2026-12-24", kind: "off" as const, ranges: [] },
    { date: "2026-12-31", kind: "custom" as const, ranges: ["09:00-13:00"] },
  ];
  const props = { busy: false, today: "2026-12-21", onAdd: vi.fn(), onRemove: vi.fn() };

  it("cada día dice si es libre o su horario, y se quita", () => {
    render(<AgendaExceptions items={items} {...props} />);
    const filas = screen.getAllByRole("listitem");
    expect(filas[0]!.textContent).toContain("Día libre");
    expect(filas[1]!.textContent).toContain("Horario especial, 09:00-13:00");
    fireEvent.click(screen.getByRole("button", { name: "Quitar 2026-12-24" }));
    expect(props.onRemove).toHaveBeenCalledWith("2026-12-24");
  });

  it("sin días lo dice, y sin fecha elegida no se puede añadir", () => {
    render(<AgendaExceptions items={[]} {...props} />);
    expect(screen.getByText("No tienes días especiales.")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Añadir" }) as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("Google Calendar", () => {
  const calendars: GoogleCalendarEntry[] = [
    { id: "marta", summary: "marta@example.com", access_role: "owner" },
    { id: "festivos", summary: "Festivos", access_role: "reader" },
  ];
  const props = { calendars, loadingCalendars: false, busy: false, onConnect: vi.fn(), onDisconnect: vi.fn(), onSaveCalendars: vi.fn() };
  const google = { connected: true, account_email: "marta@example.com", calendar_id: "marta", busy_calendar_ids: ["marta"] };

  it("sin conectar solo ofrece conectar", () => {
    render(<GoogleCalendarCard {...props} calendars={null} google={{ connected: false }} />);
    fireEvent.click(screen.getByRole("button", { name: "Conectar Google Calendar" }));
    expect(props.onConnect).toHaveBeenCalled();
  });

  it("guarda dónde se crean las reuniones y qué calendarios cuentan como ocupado", () => {
    render(<GoogleCalendarCard {...props} google={google} />);
    expect(screen.getByText("Conectado como marta@example.com")).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "Festivos" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardar calendarios" }));
    expect(props.onSaveCalendars).toHaveBeenCalledWith("marta", ["marta", "festivos"]);
  });

  it("antes de desconectar pregunta", () => {
    render(<GoogleCalendarCard {...props} google={google} />);
    fireEvent.click(screen.getByRole("button", { name: "Desconectar" }));
    expect(props.onDisconnect).not.toHaveBeenCalled();
    fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Desconectar" }));
    expect(props.onDisconnect).toHaveBeenCalled();
  });
});

describe("PeriodNav", () => {
  it("sin `onToday` ya se está en hoy: su botón se apaga", () => {
    render(<PeriodNav onPrevious={vi.fn()} onNext={vi.fn()}>22 – 28 dic</PeriodNav>);
    expect((screen.getByRole("button", { name: "Hoy" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("atrás, hoy y adelante, junto a lo que se está viendo", () => {
    const [onPrevious, onToday, onNext] = [vi.fn(), vi.fn(), vi.fn()];
    render(<PeriodNav onPrevious={onPrevious} onToday={onToday} onNext={onNext}>22 – 28 dic</PeriodNav>);
    expect(screen.getByText("22 – 28 dic")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Anterior" }));
    fireEvent.click(screen.getByRole("button", { name: "Hoy" }));
    fireEvent.click(screen.getByRole("button", { name: "Siguiente" }));
    for (const fn of [onPrevious, onToday, onNext]) expect(fn).toHaveBeenCalledOnce();
  });

  it("sus textos se pueden cambiar", () => {
    render(<PeriodNav onPrevious={vi.fn()} onToday={vi.fn()} onNext={vi.fn()} labels={{ today: "Avui" }}>desembre</PeriodNav>);
    expect(screen.getByRole("button", { name: "Avui" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Anterior" })).toBeTruthy();
  });
});
