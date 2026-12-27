import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { TooltipProvider } from "../ui/tooltip";
import { AlertsTable } from "./alerts-table";
import { PlanVsActualTable } from "./plan-vs-actual-table";
import { ReceivablesPanel } from "./receivables-panel";
import { ScenarioCards } from "./scenario-cards";
import { StatementTable } from "./statement-table";
import type { AgingDocument, FinanceAging, PlanCompareRow, PlanVsActual, StatementColumn, StatementRow } from "./types";

const wrap = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);
const clean = (s: string | null | undefined) => (s ?? "").replace(/[\u00a0\u202f]/g, " ");

describe("AlertsTable", () => {
  it("la gravedad es el color de la etiqueta y se lee aunque la alerta tenga su propio tipo", () => {
    wrap(
      <AlertsTable
        alerts={[
          { id: "a", severity: "high", type: "Cobro", title: "Zamora sin cobrar", amount_cents: 5000 },
          { id: "b", severity: "low", title: "Revisar el IVA", amount_cents: null },
        ]}
      />,
    );
    const badge = (row: number) => screen.getAllByRole("row")[row].querySelector('[data-slot="badge"]') as HTMLElement;
    expect([badge(1).dataset.variant, badge(1).textContent]).toEqual(["destructive", "Cobro, gravedad alta"]);
    expect([badge(2).dataset.variant, badge(2).textContent]).toEqual(["secondary", "Baja"]);
  });
});

const doc = (p: Partial<AgingDocument> & { number: string; contact_name: string }): AgingDocument => ({
  holded_id: p.number, date: "2026-10-01", due_date: "2026-10-31", total_cents: 10000, pending_cents: 10000,
  days_overdue: 0, bucket: "por_vencer", payment_method: null, flags: [], ...p,
});
const aging: FinanceAging = {
  total_cents: 60000,
  estimated_real_cents: 60000,
  dso_days: 30,
  buckets: [
    { key: "por_vencer", label: "Por vencer", pending_cents: 30000, count: 1 },
    { key: "1_30", label: "1–30 días", pending_cents: 10000, count: 1 },
    { key: "sin_vencimiento", label: "Sin vencimiento", pending_cents: 20000, count: 1 },
  ] as FinanceAging["buckets"],
  documents: [
    doc({ number: "F-1", contact_name: "Zamora", days_overdue: 12 }),
    doc({ number: "F-2", contact_name: "Zamora", pending_cents: 30000, due_date: "2026-12-20" }),
    doc({ number: "F-3", contact_name: "Lugo", pending_cents: 20000, due_date: null }),
  ],
  by_contact: [
    { contact_id: "z", contact_name: "Zamora", pending_cents: 40000, overdue_cents: 10000, oldest_number: "F-1", oldest_date: "2026-10-01", max_days_overdue: 12, count: 2 },
    { contact_id: "l", contact_name: "Lugo", pending_cents: 20000, overdue_cents: 0, oldest_number: "F-3", oldest_date: "2026-10-01", max_days_overdue: 0, count: 1 },
  ],
};

describe("ReceivablesPanel", () => {
  const figure = (label: string) => {
    const card = screen.getByText(label, { selector: '[data-slot="card-description"]' }).closest('[data-slot="card"]') as HTMLElement;
    return card.querySelector('[data-slot="card-title"]') as HTMLElement;
  };

  it("la antigüedad son cifras como las demás: lo vencido con importe, en rojo", () => {
    wrap(<ReceivablesPanel aging={aging} kind="receivable" />);
    expect(clean(figure("Por vencer").textContent)).toBe("300 €");
    expect(figure("Por vencer").className).not.toContain("text-destructive");
    expect(clean(figure("1–30 días").textContent)).toBe("100 €");
    expect(figure("1–30 días").className).toContain("text-destructive");
    expect(figure("31–60 días").className).not.toContain("text-destructive");
    expect(clean(document.body.textContent)).toContain("Sin vencimiento: 200 € en 1 factura");
  });

  it("al desplegar un cliente, cada documento es una fila con sus cifras en las mismas columnas", () => {
    wrap(<ReceivablesPanel aging={aging} kind="receivable" formatDate={(d) => d ?? "—"} />);
    fireEvent.click(screen.getByRole("button", { name: /Zamora/ }));
    const cells = within(screen.getByRole("link", { name: "F-1" }).closest("tr") as HTMLElement).getAllByRole("cell").map((c) => clean(c.textContent));
    expect(cells.slice(0, 4)).toEqual(["F-12026-10-01", "100", "100", "Vence el 2026-10-31, 12 días de retraso"]);
  });
});

describe("variaciones", () => {
  const columns = [
    { key: "2026-09", type: "prev", from: "2026-09", to: "2026-09", label: "Sep" },
    { key: "2026-10", type: "month", from: "2026-10", to: "2026-10", label: "Oct" },
    { key: "delta", type: "delta", from: "2026-09", to: "2026-10", label: "Δ" },
  ] as unknown as StatementColumn[];
  const rows = [
    { key: "revenue", label: "Ingresos", kind: "revenue", values: [100000, 150000, null] },
    { key: "opex", label: "Gastos", kind: "cost", values: [20000, 50000, null] },
  ] as unknown as StatementRow[];

  it("en la cuenta de resultados bastan el signo y el color", () => {
    wrap(<StatementTable columns={columns} rows={rows} />);
    expect(document.body.textContent).not.toMatch(/[▲▼Δ]/);
    expect(screen.getByRole("columnheader", { name: "Frente a sept 26" })).toBeTruthy();
    const last = (name: RegExp) => within(screen.getByRole("rowheader", { name }).closest("tr") as HTMLElement).getAllByRole("cell").pop() as HTMLElement;
    expect([last(/Ingresos/).textContent, last(/Ingresos/).className.includes("text-success")]).toEqual(["+500", true]);
    expect([last(/Gastos/).textContent, last(/Gastos/).className.includes("text-destructive")]).toEqual(["−300", true]);
  });

  it("mientras llega el mes con el que se compara, se ve que carga también la diferencia", () => {
    wrap(<StatementTable columns={columns} rows={rows} loadingMonths={["2026-09"]} />);
    const cells = within(screen.getByRole("rowheader", { name: /Ingresos/ }).closest("tr") as HTMLElement).getAllByRole("cell");
    expect(cells.map((c) => c.querySelector('[data-slot="skeleton"]') !== null)).toEqual([true, false, true]);
  });

  it("y en el plan frente a lo real, con los nombres en palabras", () => {
    const data = {
      month: "2026-11", scored: true, baseline_month: "2026-10",
      rows: [{ key: "mrr", label: "MRR", plan_cents: 506958, actual_cents: 480000, delta_cents: -26958 }],
      current: null,
    } as unknown as PlanVsActual;
    wrap(<PlanVsActualTable data={data} />);
    const row = screen.getByRole("rowheader", { name: "Ingreso mensual recurrente" }).closest("tr") as HTMLElement;
    expect(clean(within(row).getAllByRole("cell").pop()?.textContent)).toBe("−270 €");
  });
});

describe("ScenarioCards", () => {
  const row = (p: Partial<PlanCompareRow>): PlanCompareRow => ({
    month: "2027-12", discoveries_per_month: 100, closes_per_month: 10, customers_dec: 40, mrr_dec_cents: 5000000, arr_dec_cents: 60000000,
    arr_target_pct: 60, costs_monthly_cents: 100, ebitda_dec_cents: 100, cash_min_cents: 100000, cash_min_month: "2027-02",
    break_even_month: null, break_even_already: true, costs_missing: false, ...p,
  });

  it("son tres opciones de un grupo y se eligen con un clic", () => {
    const onSelect = vi.fn();
    wrap(<ScenarioCards compare={{ base: row({}), downside: row({ discoveries_per_month: 40 }), upside: row({ discoveries_per_month: 180 }) }} active="base" onSelect={onSelect} />);
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    expect(screen.getByRole("radio", { name: /Tierra/ }).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByRole("radio", { name: /Cielo/ }));
    expect(onSelect).toHaveBeenCalledWith("upside");
  });

  it("sin palabras en inglés", () => {
    wrap(<ScenarioCards compare={{ base: row({}), upside: row({ discoveries_per_month: 180 }) }} active="base" onSelect={() => {}} />);
    expect(document.body.textContent).not.toMatch(/discover|break-even|ARR|cash/i);
  });
});
