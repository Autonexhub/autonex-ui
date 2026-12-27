import { cn } from "../../lib/utils";
import { formatNumber } from "../../lib/format";
import { flushTable, TableRowHead } from "../molecules/table-card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { formatCentsRound, formatCentsSigned, formatMonthAxis } from "./format";
import { planVsActualView, type PlanVsActualViewRow } from "./plan-vs-actual";
import type { PlanVsActual } from "./types";

export interface PlanVsActualTableLabels {
  /** Nombre de la tabla para lectores de pantalla. */
  title: string;
  baseline: string;
  planCol: (month: string) => string;
  actualCol: (month: string) => string;
  deltaCol: string;
  /** Etiquetas de las filas conocidas; el resto usa la que manda la API. */
  rows: Partial<Record<"mrr" | "new_mrr" | "customers", string>>;
}

export const DEFAULT_PLAN_VS_ACTUAL_TABLE_LABELS: PlanVsActualTableLabels = {
  title: "Plan frente a real",
  baseline: "Punto de partida del plan",
  planCol: (month) => `Plan ${month}`,
  actualCol: (month) => `Real ${month}`,
  deltaCol: "Desvío",
  rows: { mrr: "Ingreso mensual recurrente", new_mrr: "Ingreso mensual nuevo", customers: "Clientes activos" },
};

/**
 * Lo previsto en el plan frente a lo facturado en el último mes cerrado. El desvío va en verde o en rojo solo si la
 * API lo puntúa; en el mes de arranque, «Punto de partida del plan» y sin desvío.
 */
export function PlanVsActualTable({ data, labels: labelsProp }: { data: PlanVsActual; labels?: Partial<PlanVsActualTableLabels> }) {
  const labels = { ...DEFAULT_PLAN_VS_ACTUAL_TABLE_LABELS, ...labelsProp, rows: { ...DEFAULT_PLAN_VS_ACTUAL_TABLE_LABELS.rows, ...labelsProp?.rows } };
  const { closed } = planVsActualView(data);
  const month = formatMonthAxis(closed.month);
  const value = (r: PlanVsActualViewRow, n: number | null) => (n === null ? "—" : r.money ? formatCentsRound(n) : formatNumber(n));
  const change = (r: PlanVsActualViewRow) =>
    r.delta === null ? "—" : r.money ? formatCentsSigned(r.delta) : formatNumber(r.delta, { signDisplay: "exceptZero" });
  return (
    <Table className={cn("tabular-nums", flushTable)}>
      <TableCaption className="sr-only">{labels.title}</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="font-normal text-muted-foreground">{closed.baseline ? labels.baseline : null}</TableHead>
          <TableHead className="text-right whitespace-normal">{labels.planCol(month)}</TableHead>
          <TableHead className="text-right whitespace-normal">{labels.actualCol(month)}</TableHead>
          <TableHead className="text-right">{labels.deltaCol}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {closed.rows.map((r) => (
          <TableRow key={r.key}>
            <TableRowHead className="whitespace-normal">{labels.rows[r.key as keyof typeof labels.rows] ?? r.label}</TableRowHead>
            <TableCell className="text-right text-muted-foreground">{value(r, r.plan)}</TableCell>
            <TableCell className="text-right">{value(r, r.actual)}</TableCell>
            <TableCell className={cn("text-right font-medium", !r.delta ? "text-muted-foreground" : r.delta > 0 ? "text-success" : "text-destructive")}>
              {change(r)}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
