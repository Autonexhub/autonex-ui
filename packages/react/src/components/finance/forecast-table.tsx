import { cn } from "../../lib/utils";
import { stickyCell, stickyRow, TableCard, TableRowHead } from "../molecules/table-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { capFirst, formatAccounting, formatMonthAxis } from "./format";
import type { PlanSimulation } from "./types";

export interface ForecastTableLabels {
  caption: string;
  /** Cabecera de la primera columna. */
  unit: string;
  mrr: string;
  revenue: string;
  costs: string;
  ebitda: string;
  cash: string;
}

export const DEFAULT_FORECAST_TABLE_LABELS: ForecastTableLabels = {
  caption: "Previsión mes a mes",
  unit: "Importes en euros",
  mrr: "Ingreso mensual recurrente",
  revenue: "Ingresos",
  costs: "Costes",
  ebitda: "EBITDA",
  cash: "Caja final",
};

type Month = PlanSimulation["months"][number];

/** Previsión mes a mes: una fila por concepto y una columna por mes. La caja por debajo del colchón, en ámbar. */
export function ForecastTable({
  months,
  cushionCents,
  labels: labelsProp,
}: {
  months: Month[];
  cushionCents: number;
  labels?: Partial<ForecastTableLabels>;
}) {
  const labels = { ...DEFAULT_FORECAST_TABLE_LABELS, ...labelsProp };
  const rows: { key: "mrr" | "revenue" | "costs" | "ebitda" | "cash"; get: (m: Month) => number; strong?: boolean }[] = [
    { key: "mrr", get: (m) => m.mrr_cents },
    { key: "revenue", get: (m) => m.revenue_cents, strong: true },
    { key: "costs", get: (m) => -Math.abs(m.costs_cents) },
    { key: "ebitda", get: (m) => m.ebitda_cents ?? m.net_cents, strong: true },
    { key: "cash", get: (m) => m.closing_cents, strong: true },
  ];
  return (
    <TableCard>
      <Table className="tabular-nums">
        <TableCaption className="sr-only">{labels.caption}</TableCaption>
        <TableHeader>
          <TableRow className={stickyRow}>
            <TableHead className={cn(stickyCell, "font-normal text-muted-foreground")}>{labels.unit}</TableHead>
            {months.map((m) => (
              <TableHead key={m.month} className="text-right">
                {capFirst(formatMonthAxis(m.month))}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => (
            <TableRow key={r.key} className={cn(stickyRow, r.strong && "font-medium", r.key === "cash" && "bg-muted")}>
              <TableRowHead className={cn(stickyCell, r.strong && "font-medium")}>{labels[r.key]}</TableRowHead>
              {months.map((m) => (
                <TableCell key={m.month} className={cn("text-right", r.key === "cash" && m.closing_cents < cushionCents && "bg-warning-soft")}>
                  {formatAccounting(r.get(m))}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableCard>
  );
}
