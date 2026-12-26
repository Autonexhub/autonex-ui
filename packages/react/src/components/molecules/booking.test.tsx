import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setLocale } from "../../lib/locale";
import {
  BookingConfirmation, BookingDateStep, BookingDetailsStep, BookingHostStep, BookingProgress, BookingTimeStep, type BookingHost,
} from "./booking";

const MARTA: BookingHost = { id: 1, display_name: "Marta García", title: "Selección", duration_minutes: 30, timezone: "Europe/Madrid" };
const LUIS: BookingHost = { ...MARTA, id: 2, display_name: "Luis Pérez", duration_minutes: 45 };
const horas = (props = {}) => (
  <BookingTimeStep date="2026-12-23" slots={["10:00", "11:30"]} loading={false} selected={null} hostTz="Europe/Madrid" guestTz="Europe/Madrid"
    onSelect={() => {}} onBack={() => {}} {...props} />
);

afterEach(() => setLocale("es-ES"));

describe("página de reserva", () => {
  it("dice en qué paso va", () => {
    render(<BookingProgress step="time" />);
    expect(screen.getByText("Hora")).toBeTruthy();
    expect(screen.getByText("Paso 2 de 4")).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50");
  });

  it("se elige con quién pulsando su fila", () => {
    const onSelect = vi.fn();
    render(<BookingHostStep hosts={[MARTA, LUIS]} onSelect={onSelect} />);
    expect(screen.getByRole("button", { name: "Luis Pérez" }).closest('[role="listitem"]')!.textContent).toContain("45 min");
    fireEvent.click(screen.getByRole("button", { name: "Luis Pérez" }));
    expect(onSelect).toHaveBeenCalledWith(LUIS);
  });

  it("solo deja elegir los días con horas, y el calendario va en el idioma de la app", () => {
    const onSelect = vi.fn();
    setLocale("ca-ES");
    const { container } = render(<BookingDateStep days={[{ date: "2026-12-23" }]} loading={false} selected={null} onSelect={onSelect} />);
    expect(container.textContent).toContain("desembre");
    const dia = (n: string) => [...container.querySelectorAll<HTMLButtonElement>("td button")].find((b) => b.textContent === n)!;
    expect(dia("22").disabled).toBe(true);
    fireEvent.click(dia("23"));
    expect(onSelect).toHaveBeenCalledWith("2026-12-23");
  });

  it("la hora elegida queda marcada y volver a pulsarla sigue adelante", () => {
    const onSelect = vi.fn();
    render(horas({ selected: "10:00", onSelect }));
    const diez = screen.getByRole("radio", { name: "10:00" });
    expect(diez.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(diez);
    expect(onSelect).toHaveBeenLastCalledWith("10:00");
    fireEvent.click(screen.getByRole("radio", { name: "11:30" }));
    expect(onSelect).toHaveBeenLastCalledWith("11:30");
  });

  it("con duración dice hasta cuándo, y a quien está en otra zona, también su hora", () => {
    render(horas({ durationMinutes: 60, guestTz: "America/Argentina/Buenos_Aires" }));
    expect(screen.getByRole("radio", { name: /10:00–11:00/ }).textContent).toContain("06:00–07:00");
    expect(screen.getByText(/tu zona \(Buenos Aires\)/)).toBeTruthy();
  });

  it("al pedir los datos dice qué hora es, si no se ha podido reservar, y con el email fijado no se cambia", () => {
    render(<BookingDetailsStep value={{ name: "Ana", email: "ana@example.com", phone: "", notes: "" }} onChange={() => {}} onSubmit={() => {}} onBack={() => {}}
      submitting={false} error="Esa hora ya no está libre." summary="miércoles, 23 de diciembre, 10:00" emailLocked />);
    expect(screen.getByRole("heading").textContent).toBe("Miércoles, 23 de diciembre, 10:00");
    expect(screen.getByRole("alert").textContent).toBe("Esa hora ya no está libre.");
    expect((screen.getByLabelText("Email") as HTMLInputElement).readOnly).toBe(true);
  });

  it("al terminar da el enlace de la videollamada y el del calendario", () => {
    render(<BookingConfirmation email="ana@example.com" result={{ manage_url: "/cambiar", meeting: {
      scheduled_at: "2026-12-23 10:00:00", duration_minutes: 30, timezone: "Europe/Madrid", host_name: "Marta García", google_meet_link: "https://meet.google.com/x",
    } }} />);
    const enlace = (name: string) => screen.getByRole("link", { name }).getAttribute("href");
    expect(enlace("Unirse a la videollamada")).toBe("https://meet.google.com/x");
    expect(enlace("Añadir a Google Calendar")).toContain("20261223T090000Z");
    expect(enlace("Cambiar o cancelar")).toBe("/cambiar");
  });
});
