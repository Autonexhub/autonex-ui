import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { TooltipProvider } from "../ui/tooltip";
import { ForecastDrivers } from "./forecast-drivers";
import { MilestonesDialog } from "./milestones-dialog";
import type { PlanLevers } from "./types";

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

  it("quita la contratación de su fila", () => {
    const onChange = vi.fn();
    wrap(<ForecastDrivers {...props} onChange={onChange} />);
    fireEvent.click(screen.getAllByRole("button", { name: "Quitar contratación" })[0]!);
    expect(onChange).toHaveBeenCalledWith({ ...levers, hires: [levers.hires[1]] });
  });
});
