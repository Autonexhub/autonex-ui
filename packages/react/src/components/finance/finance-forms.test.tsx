import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Button } from "../ui/button";
import { TooltipProvider } from "../ui/tooltip";
import { CushionEditor } from "./cushion-editor";
import { ForecastDrivers } from "./forecast-drivers";
import { MilestonesDialog } from "./milestones-dialog";
import { RecurringCostDialog } from "./recurring-cost-dialog";
import type { PlanLevers, RecurringCost } from "./types";

const wrap = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);
/** El control al que apunta una etiqueta que se ve. */
const labelled = (text: string) => screen.getAllByText(text, { selector: "label" }).map((l) => (l as HTMLLabelElement).control);

describe("MilestonesDialog", () => {
  const milestones = [
    { month: "2026-12", arr_cents: 35_000_000 },
    { month: "2027-06", arr_cents: 45_000_000 },
  ];

  it("la primera fila lleva las etiquetas, cada una con su control", () => {
    wrap(<MilestonesDialog open onOpenChange={() => {}} milestones={milestones} onSubmit={async () => {}} />);
    expect(labelled("Mes")).toEqual([screen.getByRole("combobox", { name: "Mes del hito 1" })]);
    expect(labelled("Ingreso anual")).toEqual([screen.getByRole("textbox", { name: "Ingreso anual del hito 1" })]);
  });

  it("guarda lo que queda después de cambiar un importe y quitar un hito", async () => {
    const onSubmit = vi.fn(async () => {});
    wrap(<MilestonesDialog open onOpenChange={() => {}} milestones={milestones} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Ingreso anual del hito 2" }), { target: { value: "500000" } });
    fireEvent.click(screen.getByRole("button", { name: "Quitar el hito 1" }));
    fireEvent.submit(document.querySelector("form")!);
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith([{ month: "2027-06", arr_cents: 50_000_000 }]));
  });

  it("es un panel, y con algo cambiado pregunta antes de cerrarse", () => {
    const onOpenChange = vi.fn();
    wrap(<MilestonesDialog open onOpenChange={onOpenChange} milestones={milestones} onSubmit={async () => {}} />);
    expect(screen.getByRole("dialog", { name: "Hitos del plan" }).hasAttribute("data-inline")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Añadir hito" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Salir sin guardar" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});

describe("RecurringCostDialog", () => {
  const cost: RecurringCost = {
    id: 1, name: "Alquiler", category: "general", amount_cents: 120_000, vat_basis_points: 2100, frequency: "monthly", day_of_month: 5,
    months_of_year: [], start_month: "2026-01", end_month: null, active: true, notes: "",
  } as RecurringCost;
  const save = () => fireEvent.submit(document.querySelector("form")!);
  const name = () => screen.getByRole("textbox", { name: "Nombre" });

  it("es un panel con sus campos por secciones", () => {
    wrap(<RecurringCostDialog open onOpenChange={() => {}} cost={cost} onSubmit={async () => {}} />);
    expect(screen.getByRole("dialog", { name: "Editar coste fijo" }).hasAttribute("data-inline")).toBe(true);
    expect([...document.querySelectorAll("legend")].map((l) => l.textContent)).toEqual(["Qué es", "Cuánto", "Cuándo se paga"]);
  });

  it("sin tocar nada se cierra; con algo escrito, pregunta", () => {
    const onOpenChange = vi.fn();
    wrap(<RecurringCostDialog open onOpenChange={onOpenChange} cost={cost} onSubmit={async () => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onOpenChange).toHaveBeenCalledTimes(1);
    fireEvent.change(name(), { target: { value: "Alquiler del local" } });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.getByRole("alertdialog", { name: "¿Salir sin guardar?" })).toBeTruthy();
    expect(onOpenChange).toHaveBeenCalledTimes(1);
  });

  it("si no se puede guardar, sigue abierto y lo dice; el error de un campo sale en el suyo", async () => {
    const onOpenChange = vi.fn();
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error("500")).mockRejectedValueOnce({ errors: { name: "Ya hay uno con ese nombre" } });
    wrap(<RecurringCostDialog open onOpenChange={onOpenChange} cost={cost} onSubmit={onSubmit} />);
    save();
    expect((await screen.findByRole("alert")).textContent).toBe("No se ha podido guardar. Inténtalo de nuevo.");
    save();
    await waitFor(() => expect(screen.getByRole("alert").textContent).toBe("Ya hay uno con ese nombre"));
    expect(document.activeElement).toBe(name());
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("si falta algo, lleva al primer campo que está mal", async () => {
    wrap(<RecurringCostDialog open onOpenChange={() => {}} cost={cost} onSubmit={async () => {}} />);
    const day = screen.getByRole("textbox", { name: "Día de pago" });
    fireEvent.change(day, { target: { value: "40" } });
    save();
    await waitFor(() => expect(document.activeElement).toBe(day));
    expect(screen.getByRole("alert").textContent).toBe("Un día entre 1 y 31");
  });
});

describe("CushionEditor", () => {
  it("si no se puede guardar, sigue abierto con lo escrito y lo dice hasta que se cambia", async () => {
    const onSave = vi.fn().mockRejectedValueOnce(new Error("500")).mockResolvedValueOnce(undefined);
    wrap(
      <CushionEditor cushionCents={1_500_000} onSave={onSave}>
        <Button>Colchón</Button>
      </CushionEditor>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Colchón" }));
    const field = screen.getByRole("textbox", { name: "Colchón mínimo de caja" }) as HTMLInputElement;
    fireEvent.change(field, { target: { value: "20.000" } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect((await screen.findByRole("alert")).textContent).toBe("No se ha podido guardar. Inténtalo de nuevo.");
    expect(field.value).toBe("20.000");
    fireEvent.change(field, { target: { value: "21.000" } });
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(screen.queryByRole("textbox")).toBeNull());
    expect(onSave).toHaveBeenLastCalledWith(2_100_000);
  });
});

describe("ForecastDrivers", () => {
  const levers: PlanLevers = {
    new_customers_per_month: 2, arpa_new_cents: 30_000, churn_pct: 2, services_cents_per_month: 0, usage_cents_per_month: 0,
    cost_to_serve_pct: 28, dso_days: 28,
    hires: [
      { role: "Soporte", monthly_cents: 350_000, start_month: "2027-04" },
      { role: "Ventas", monthly_cents: 300_000, start_month: "2027-06" },
    ],
  };
  const props = {
    scenario: "base" as const, onScenario: () => {}, levers, dirty: false, onSave: () => {}, onReset: () => {},
    cushionCents: 0, onCushionSave: () => {}, fixedCostsMonthlyCents: 0,
  };

  it("en las contrataciones, la primera fila lleva las etiquetas, cada una con su control", () => {
    wrap(<ForecastDrivers {...props} onChange={() => {}} />);
    expect(labelled("Puesto")).toEqual([screen.getByRole("textbox", { name: "Puesto 1" })]);
    expect(labelled("Coste al mes")).toEqual([screen.getAllByRole("textbox", { name: "Coste mensual" })[0]]);
    expect(labelled("Desde")).toEqual([screen.getAllByRole("combobox", { name: "Mes de alta" })[0]]);
  });

  it("los títulos de sus apartados son todos del mismo nivel", () => {
    wrap(<ForecastDrivers {...props} onChange={() => {}} />);
    expect(screen.getByRole("heading", { name: "Contrataciones", level: 2 })).toBeTruthy();
  });

  it("quita la contratación de su fila", () => {
    const onChange = vi.fn();
    wrap(<ForecastDrivers {...props} onChange={onChange} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Quitar contratación" })[0]!);
    expect(onChange).toHaveBeenCalledWith({ ...levers, hires: [levers.hires[1]] });
  });
});
