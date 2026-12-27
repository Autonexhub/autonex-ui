import { Fragment, useState, type ReactElement } from "react";
import { cn } from "../../lib/utils";
import { TableCard, TreeRowHead, stickyCell, stickyRow } from "../molecules/table-card";
import { Button } from "../ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { cashCell } from "./cash-chart";
import { formatPeriodAxis, formatSignedPlain } from "./format";
import type { CashTableRow, FinanceTreasury } from "./types";

export interface CashFlowTableLabels {
  caption: string;
  /** Cabecera de la primera columna. */
  concept: string;
  total: string;
  /** Tooltip de un saldo final bajo el colchón. */
  belowCushion: string;
  margin: string;
}

export const DEFAULT_CASH_FLOW_TABLE_LABELS: CashFlowTableLabels = {
  caption: "Entradas y salidas de caja por periodo",
  concept: "Importes en euros",
  total: "Total",
  belowCushion: "Por debajo del colchón mínimo",
  margin: "Margen sobre el colchón",
};

/** Filas que son salidas de caja: llegan en positivo y se enseñan con signo contable (entre paréntesis). */
const OUTFLOW = /^(payments|vat)/;

/**
 * Movimientos de caja por periodo, tal como los da la API en `table`: saldo inicial, cobros y pagos por tipo, IVA,
 * flujo neto y saldo final, y a la derecha el total. Lo que sale va entre paréntesis. Debajo, el margen sobre el
 * colchón (saldo final menos colchón) con su signo; un saldo final por debajo del colchón va además en ámbar.
 * Con `onPeriodClick`, la cabecera de cada periodo abre su detalle.
 */
export function CashFlowTable({
  data,
  selected,
  onPeriodClick,
  labels: labelsProp,
}: {
  data: Pick<FinanceTreasury, "table" | "periods" | "cushion_cents"> & { horizon?: FinanceTreasury["horizon"] };
  selected?: string | null;
  onPeriodClick?: (start: string) => void;
  labels?: Partial<CashFlowTableLabels>;
}) {
  const labels = { ...DEFAULT_CASH_FLOW_TABLE_LABELS, ...labelsProp };
  const { columns, rows } = data.table;
  const [open, setOpen] = useState<Set<string>>(() => new Set(rows.filter((r) => r.children?.length).map((r) => r.key)));
  const colLabel = (c: { start: string; label: string }) => (data.horizon ? formatPeriodAxis(c, data.horizon) : c.label);
  const closingRow = rows.find((r) => r.key === "closing");
  const margins = closingRow ? closingRow.values.map((v) => v - data.cushion_cents) : null;
  const below = (i: number) => data.periods[i]?.below_cushion ?? data.periods[i]?.closing_cents < data.cushion_cents;

  const signed = (r: CashTableRow, v: number) => (OUTFLOW.test(r.key) ? -Math.abs(v) : v);
  const total = (r: CashTableRow): number | null => {
    if (r.values.length === 0) return null;
    if (r.key === "opening") return r.values[0];
    if (r.key === "closing") return r.values[r.values.length - 1];
    return r.values.reduce((s, v) => s + signed(r, v), 0);
  };

  const toggle = (key: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (!n.delete(key)) n.add(key);
      return n;
    });

  const renderRow = (r: CashTableRow, depth: number): ReactElement | null => {
    // Detalle a cero en todo el horizonte: fuera, para no llenar la tabla de guiones.
    if (depth > 0 && r.values.every((v) => v === 0)) return null;
    const kids = (r.children?.length ?? 0) > 0;
    const isOpen = open.has(r.key);
    const strong = depth === 0;
    const isClosing = r.key === "closing";
    const tot = total(r);
    return (
      <Fragment key={r.key}>
        <TableRow className={isClosing ? "bg-muted hover:bg-muted" : stickyRow}>
          <TreeRowHead depth={depth} open={isOpen} onToggle={kids ? () => toggle(r.key) : undefined} className={cn(stickyCell, strong ? "font-medium" : "text-muted-foreground")}>
            {r.label}
          </TreeRowHead>
          {r.values.map((v, i) => {
            const { text, tone } = cashCell(r.key, signed(r, v));
            const low = isClosing && below(i);
            return (
              <TableCell
                key={columns[i]?.start ?? i}
                className={cn(
                  "text-right",
                  strong ? "font-medium" : "text-muted-foreground",
                  selected === columns[i]?.start && "bg-muted",
                  low && "bg-warning-soft text-warning",
                  tone === "bad" && "text-destructive",
                )}
                title={low ? labels.belowCushion : undefined}
              >
                {text}
              </TableCell>
            );
          })}
          <TableCell className={cn("text-right", strong ? "font-medium" : "text-muted-foreground")}>{tot === null ? "" : cashCell(r.key, tot).text}</TableCell>
        </TableRow>
        {kids && isOpen && r.children!.map((c) => renderRow(c, depth + 1))}
      </Fragment>
    );
  };

  return (
    <TableCard>
      <Table className="tabular-nums">
        <TableCaption className="sr-only">{labels.caption}</TableCaption>
        <TableHeader>
          <TableRow className="bg-card hover:bg-card">
            <TableHead className={cn(stickyCell, "font-normal text-muted-foreground")}>{labels.concept}</TableHead>
            {columns.map((c) => (
              <TableHead key={c.start} className={cn("text-right", selected === c.start && "bg-muted")}>
                {onPeriodClick ? (
                  <Button variant="ghost" size="sm" className="-mr-3" onClick={() => onPeriodClick(c.start)}>
                    {colLabel(c)}
                  </Button>
                ) : (
                  colLabel(c)
                )}
              </TableHead>
            ))}
            <TableHead className="text-right">{labels.total}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r) => renderRow(r, 0))}
          {margins && (
            <TableRow className={stickyRow}>
              <TreeRowHead className={cn(stickyCell, "text-muted-foreground")}>{labels.margin}</TreeRowHead>
              {margins.map((m, i) => (
                <TableCell key={columns[i]?.start ?? i} className={cn("text-right text-muted-foreground", selected === columns[i]?.start && "bg-muted")}>
                  {formatSignedPlain(m)}
                </TableCell>
              ))}
              <TableCell className="text-right text-muted-foreground">{margins.length > 0 ? formatSignedPlain(margins[margins.length - 1]) : ""}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableCard>
  );
}
