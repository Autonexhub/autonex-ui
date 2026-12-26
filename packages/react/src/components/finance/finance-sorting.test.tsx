import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { TooltipProvider } from "../ui/tooltip";
import { AlertsTable } from "./alerts-table";
import { CashPeriodDetail } from "./cash-period-detail";
import { FixedCosts } from "./fixed-costs";
import { ReceivablesPanel } from "./receivables-panel";
import type { AgingDocument, CashPeriod, FinanceAging, FinanceAlert, RecurringCost } from "./types";

const wrap = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>);
const click = (name: RegExp, n = 0) => fireEvent.click(screen.getAllByRole("button", { name })[n]);

describe("AlertsTable: orden", () => {
  const alerts: FinanceAlert[] = [
    { id: "a", severity: "high", type: "Cobro", title: "Zamora sin cobrar", amount_cents: 5000 },
    { id: "b", severity: "low", type: "IVA", title: "Ávila revisar", amount_cents: null },
    { id: "c", severity: "medium", type: "Banco", title: "barcelona duplicado", amount_cents: 90000 },
  ];
  const titles = () => screen.getAllByRole("row").slice(1).map((r) => within(r).getByText(/sin cobrar|revisar|duplicado/).textContent);

  it("orden de la API por defecto; por importe con vacíos al final; por descripción sin tildes", () => {
    wrap(<AlertsTable alerts={alerts} />);
    expect(titles()).toEqual(["Zamora sin cobrar", "Ávila revisar", "barcelona duplicado"]);
    click(/Importe/);
    expect(titles()).toEqual(["Zamora sin cobrar", "barcelona duplicado", "Ávila revisar"]);
    click(/Importe/);
    expect(titles()).toEqual(["barcelona duplicado", "Zamora sin cobrar", "Ávila revisar"]);
    click(/Descripción/);
    expect(titles()).toEqual(["Ávila revisar", "barcelona duplicado", "Zamora sin cobrar"]);
  });
});

describe("CashPeriodDetail: orden", () => {
  const period = {
    start: "2026-12-01",
    end: "2026-12-31",
    label: "Diciembre",
    closing_cents: 100000,
    in_cents: 30000,
    out_cents: -1000,
    lines: [
      { kind: "invoice", direction: "in", label: "Zamora F-10", amount_cents: 10000, date: "2026-12-20", href: null },
      { kind: "invoice", direction: "in", label: "Ávila F-2", amount_cents: 20000, date: null, href: null },
      { kind: "invoice", direction: "in", label: "barcelona F-7", amount_cents: 500, date: "2026-12-05", href: null },
      { kind: "fixed_cost", direction: "out", label: "Alquiler", amount_cents: -1000, date: "2026-12-01", href: null },
    ],
  } as unknown as CashPeriod;
  const table = (name: string) => within(screen.getByRole("table", { name }));
  const ins = () => table("Cobros previstos").getAllByRole("rowheader").map((th) => th.textContent?.split("Factura")[0]);

  it("por concepto, fecha (vacías al final) e importe", () => {
    wrap(<CashPeriodDetail period={period} />);
    expect(ins()).toEqual(["Zamora F-10", "Ávila F-2", "barcelona F-7"]);
    click(/Concepto/);
    expect(ins()).toEqual(["Ávila F-2", "barcelona F-7", "Zamora F-10"]);
    click(/Fecha/);
    expect(ins()).toEqual(["barcelona F-7", "Zamora F-10", "Ávila F-2"]);
    click(/Importe/);
    expect(ins()).toEqual(["barcelona F-7", "Zamora F-10", "Ávila F-2"]);
    click(/Importe/);
    expect(ins()).toEqual(["Ávila F-2", "Zamora F-10", "barcelona F-7"]);
  });

  it("la cabecera de las dos tablas anuncia el orden", () => {
    wrap(<CashPeriodDetail period={period} />);
    const sort = (name: string) => table(name).getByRole("columnheader", { name: /^Concepto/ }).getAttribute("aria-sort");
    expect(sort("Cobros previstos")).toBeNull();
    click(/^Concepto/);
    expect([sort("Cobros previstos"), sort("Pagos previstos")]).toEqual(["ascending", "ascending"]);
    click(/^Concepto/);
    expect(sort("Pagos previstos")).toBe("descending");
    click(/^Concepto/);
    expect(sort("Cobros previstos")).toBeNull();
  });

  it("una previsión lo dice con la palabra entera", () => {
    wrap(<CashPeriodDetail period={{ ...period, lines: [{ ...period.lines[0], is_estimate: true }] } as CashPeriod} />);
    expect(screen.getByRole("rowheader").textContent).toBe("Zamora F-10Factura, estimado");
  });
});

describe("FixedCosts: orden", () => {
  const cost = (id: number, name: string, cents: number, day: number): RecurringCost => ({
    id, name, category: "general", amount_cents: cents, vat_basis_points: 2100, frequency: "monthly", day_of_month: day,
    months_of_year: [], start_month: "2026-01", end_month: null, active: true, notes: "",
  });
  const items = [cost(1, "Zoom", 1500, 5), cost(2, "Álava Gestoría", 9000, 20), cost(3, "agua", 3000, 1)];
  const names = () => screen.getAllByText(/Zoom|Gestoría|agua/).map((n) => n.textContent);

  it("dentro de cada categoría, por nombre, día e importe", () => {
    wrap(
      <FixedCosts
        fixedCosts={{ monthly_total_cents: 13500, items, by_category: [{ category: "general", label: "Generales", monthly_cents: 13500 }] } as never}
        suggestions={[]}
        onAdd={() => {}}
        onEdit={() => {}}
        onDelete={() => {}}
        onAddSuggestion={() => {}}
      />,
    );
    expect(names()).toEqual(["Zoom", "Álava Gestoría", "agua"]);
    click(/^Coste/);
    expect(names()).toEqual(["agua", "Álava Gestoría", "Zoom"]);
    click(/^Día/);
    expect(names()).toEqual(["agua", "Zoom", "Álava Gestoría"]);
    click(/Importe/);
    click(/Importe/);
    expect(names()).toEqual(["Álava Gestoría", "agua", "Zoom"]);
    expect(screen.getByRole("columnheader", { name: /Importe/ }).getAttribute("aria-sort")).toBe("descending");
    expect(screen.getByRole("columnheader", { name: /^Coste/ }).getAttribute("aria-sort")).toBeNull();
  });
});

const doc = (p: Partial<AgingDocument> & { number: string; contact_name: string }): AgingDocument => ({
  holded_id: p.number, date: "2026-10-01", due_date: "2026-10-31", total_cents: 10000, pending_cents: 10000,
  days_overdue: 0, bucket: "por_vencer", payment_method: null, flags: [], ...p,
});

const agingFixture: FinanceAging = {
  total_cents: 60000,
  estimated_real_cents: 60000,
  dso_days: 30,
  buckets: [],
  documents: [
    doc({ number: "F-1", contact_name: "Zamora", days_overdue: 40, due_date: "2026-10-01" }),
    doc({ number: "F-2", contact_name: "Ávila", pending_cents: 30000, due_date: "2026-12-20" }),
    doc({ number: "F-3", contact_name: "barcelona", pending_cents: 20000, due_date: null }),
  ],
  by_contact: [
    { contact_id: "z", contact_name: "Zamora", pending_cents: 10000, overdue_cents: 10000, oldest_number: "F-1", oldest_date: "2026-09-01", max_days_overdue: 40, count: 1 },
    { contact_id: "a", contact_name: "Ávila", pending_cents: 30000, overdue_cents: 0, oldest_number: "F-2", oldest_date: "2026-11-20", max_days_overdue: 0, count: 1 },
    { contact_id: "b", contact_name: "barcelona", pending_cents: 20000, overdue_cents: 0, oldest_number: "F-3", oldest_date: "2026-11-01", max_days_overdue: 0, count: 1 },
  ],
};

const contacts = () => screen.getAllByRole("rowheader").map((th) => within(th).getByText(/Zamora|Ávila|barcelona|Valencia/).textContent);

describe("ReceivablesPanel: orden de la tabla por cliente", () => {
  it("por defecto el más atrasado primero; luego por cliente, pendiente, más antigua y estado", () => {
    wrap(<ReceivablesPanel aging={agingFixture} kind="receivable" />);
    expect(contacts()).toEqual(["Zamora", "Ávila", "barcelona"]);
    click(/^Cliente$/);
    expect(contacts()).toEqual(["Ávila", "barcelona", "Zamora"]);
    click(/^Pendiente$/);
    expect(contacts()).toEqual(["Zamora", "barcelona", "Ávila"]);
    click(/Más antigua/);
    // Vencimiento de la más antigua; si no vence, su fecha de emisión.
    expect(contacts()).toEqual(["Zamora", "barcelona", "Ávila"]);
    click(/^Estado$/);
    // vencida → sin vencimiento → en plazo
    expect(contacts()).toEqual(["Zamora", "barcelona", "Ávila"]);
    expect(screen.getByRole("columnheader", { name: /Estado/ }).getAttribute("aria-sort")).toBe("ascending");
  });
});
