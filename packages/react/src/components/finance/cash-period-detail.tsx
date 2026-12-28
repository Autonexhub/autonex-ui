import { ArrowSquareOut, X } from "@phosphor-icons/react";
import { defaultRenderLink, type RenderLink } from "../../lib/render-link";
import { cn } from "../../lib/utils";
import { DataLink } from "../molecules/data-link";
import { sortRows, useSort } from "../molecules/sort-rows";
import { SortableTableHead, type SortState } from "../molecules/sortable-table-head";
import { TableRowHead, flushTable, flushTableRoom } from "../molecules/table-card";
import { Button } from "../ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHeader, TableRow } from "../ui/table";
import { formatCentsRound, formatDayShort } from "./format";
import type { CashPeriod, CashPeriodLine } from "./types";

export interface CashPeriodDetailLabels {
  /** «Saldo final previsto: 79.900 €». */
  detailClosing: (amount: string) => string;
  willIn: string;
  willOut: string;
  nothingIn: string;
  nothingOut: string;
  close: string;
  /** Tras el tipo de una línea que es una previsión. */
  estimated: string;
  /** Cabeceras ordenables de cada tabla. */
  conceptHeader: string;
  dateHeader: string;
  amountHeader: string;
  /** Nombre de cada tipo de línea (`invoice`, `recurring_billing`…); si falta, se escribe el tipo tal cual. */
  kind: Record<string, string>;
}

export const DEFAULT_CASH_PERIOD_DETAIL_LABELS: CashPeriodDetailLabels = {
  detailClosing: (amount) => `Saldo final previsto: ${amount}`,
  willIn: "Cobros previstos",
  willOut: "Pagos previstos",
  nothingIn: "Sin cobros previstos.",
  nothingOut: "Sin pagos previstos.",
  close: "Cerrar",
  estimated: "estimado",
  conceptHeader: "Concepto",
  dateHeader: "Fecha",
  amountHeader: "Importe",
  kind: {
    invoice: "Factura",
    recurring_billing: "Facturación recurrente",
    fixed_cost: "Coste fijo",
    purchase: "Compra",
    vat: "IVA (modelo 303)",
    other: "Otros",
  },
};

type LineSortKey = "label" | "date" | "amount";

const LINE_SORT = {
  label: (l: CashPeriodLine) => l.label,
  date: (l: CashPeriodLine) => l.date,
  amount: (l: CashPeriodLine) => Math.abs(l.amount_cents),
};

function Lines({
  title,
  total,
  lines,
  empty,
  labels,
  renderLink,
  sort,
  onToggle,
}: {
  title: string;
  total: number;
  lines: CashPeriodLine[];
  empty: string;
  labels: CashPeriodDetailLabels;
  renderLink: RenderLink;
  sort: SortState<LineSortKey> | null;
  onToggle: (k: LineSortKey) => void;
}) {
  const name = (l: CashPeriodLine) =>
    !l.href ? (
      l.label
    ) : /^https?:\/\//.test(l.href) ? (
      <DataLink href={l.href} target="_blank" rel="noreferrer">
        {l.label} <ArrowSquareOut className="inline size-3.5 text-muted-foreground" />
      </DataLink>
    ) : (
      <DataLink asChild>{renderLink({ href: l.href, className: "", children: l.label })}</DataLink>
    );
  return (
    <section className="min-w-0">
      <h3 className="text-muted-foreground">{title}</h3>
      <p className="text-2xl font-semibold tabular-nums">{formatCentsRound(Math.abs(total))}</p>
      {lines.length === 0 ? (
        <p className="mt-2 text-muted-foreground">{empty}</p>
      ) : (
        <div className={flushTableRoom}>
          <Table className={cn("tabular-nums", flushTable)}>
            <TableCaption className="sr-only">{title}</TableCaption>
            <TableHeader>
              <TableRow>
                <SortableTableHead k="label" sort={sort} onToggle={onToggle}>{labels.conceptHeader}</SortableTableHead>
                <SortableTableHead k="date" sort={sort} onToggle={onToggle} className="w-0">{labels.dateHeader}</SortableTableHead>
                <SortableTableHead k="amount" sort={sort} onToggle={onToggle} className="w-0 text-right">{labels.amountHeader}</SortableTableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortRows(lines, sort, LINE_SORT).map((l, i) => (
                <TableRow key={`${l.label}-${i}`}>
                  <TableRowHead className="whitespace-normal">
                    {name(l)}
                    <p className="text-xs text-muted-foreground">
                      {labels.kind[l.kind] ?? l.kind}
                      {l.is_estimate && `, ${labels.estimated}`}
                    </p>
                  </TableRowHead>
                  <TableCell className="text-muted-foreground">{l.date ? formatDayShort(l.date) : "—"}</TableCell>
                  <TableCell className="text-right">{formatCentsRound(Math.abs(l.amount_cents))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </section>
  );
}

/**
 * Un periodo de la caja prevista: qué se cobra y qué se paga, línea a línea. Concepto, fecha e importe ordenan las dos
 * tablas a la vez; sin orden, el de la API, y lo que no tiene fecha, al final.
 */
export function CashPeriodDetail({
  period,
  onClose,
  className,
  renderLink = defaultRenderLink,
  labels: labelsProp,
}: {
  period: CashPeriod;
  onClose?: () => void;
  className?: string;
  /** Pinta los enlaces internos; los de fuera (`https://…`) se abren en otra pestaña. */
  renderLink?: RenderLink;
  labels?: Partial<CashPeriodDetailLabels>;
}) {
  const labels: CashPeriodDetailLabels = { ...DEFAULT_CASH_PERIOD_DETAIL_LABELS, ...labelsProp, kind: { ...DEFAULT_CASH_PERIOD_DETAIL_LABELS.kind, ...labelsProp?.kind } };
  const { sort, onToggle } = useSort<LineSortKey>();
  const shared = { labels, renderLink, sort, onToggle };
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{period.label}</CardTitle>
        <CardDescription className="tabular-nums">{labels.detailClosing(formatCentsRound(period.closing_cents))}</CardDescription>
        {onClose && (
          <CardAction>
            <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label={labels.close}>
              <X />
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-6 md:grid-cols-2">
        <Lines title={labels.willIn} total={period.in_cents} lines={period.lines.filter((l) => l.direction === "in")} empty={labels.nothingIn} {...shared} />
        <Lines title={labels.willOut} total={period.out_cents} lines={period.lines.filter((l) => l.direction === "out")} empty={labels.nothingOut} {...shared} />
      </CardContent>
    </Card>
  );
}
