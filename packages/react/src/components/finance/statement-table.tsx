import { Fragment, useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { formatNumber } from "../../lib/format";
import { cn } from "../../lib/utils";
import { InfoTip } from "../molecules/info-tip";
import { TableCard, TreeRowHead, stickyCell, stickyRow } from "../molecules/table-card";
import { Skeleton } from "../ui/skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { statementTree, type StatementNode } from "./finance-data";
import { capFirst, formatAccounting, formatMonthAxis, formatMonthLong, formatSignedPlain } from "./format";
import { columnIncomplete, defaultColumns, deltaCell, periodColumns, valueIndex, wideColumns, type CompareMode } from "./statement-columns";
import type { StatementColumn, StatementRow } from "./types";

export interface StatementTableLabels {
  caption: string;
  /** Cabecera de la primera columna, según se vean importes o porcentajes. */
  eur: string;
  pctOfRevenue: string;
  legacyBand: string;
  /** Cabecera de la columna de la variación: «Frente a sep 26». */
  deltaHead: (what: string) => string;
  /** Nota bajo la tabla con los meses con costes incompletos. */
  incompleteNote: (months: string) => string;
  unclassifiedHintLabel: string;
  unclassifiedHint: string;
}

export const DEFAULT_STATEMENT_TABLE_LABELS: StatementTableLabels = {
  caption: "Cuenta de resultados de gestión, desplegable hasta la cuenta contable",
  eur: "Importes en euros",
  pctOfRevenue: "Porcentaje sobre ingresos",
  legacyBand: "Histórico AJE GAMAN (aprox.)",
  deltaHead: (what) => `Frente a ${what}`,
  incompleteNote: (months) => `* Faltan compras de ${months} en Holded: costes, EBITDA y resultado de esas columnas son provisionales y su variación es una estimación.`,
  unclassifiedHintLabel: "Qué es «Sin clasificar»",
  unclassifiedHint: "Cuentas que no encajan en ninguna regla: ventas sin cuenta o gastos fuera del grupo 6. Revísalas y clasifícalas en Holded.",
};

const isCost = (r: StatementRow) => r.kind === "cost";

export type StatementMode = "amount" | "pct";
export type StatementView = "compact" | "wide";

/** Filas que se abren al cargar: los bloques de primer nivel (las líneas y las cuentas, cerradas). */
const OPEN_BY_DEFAULT = ["revenue", "cost_to_serve", "opex"];

/**
 * Cuenta de resultados de gestión: el concepto fijo a la izquierda y cada bloque desplegable hasta la cuenta contable
 * (`showAccounts` oculta su número). `compact` enseña el mes comparado, el mes y la variación; `wide`, los doce meses.
 * `compare` elige con qué mes se compara, y sin datos de ese mes no hay variación. La variación es el efecto en el
 * resultado (un coste que baja suma), con su signo, y es lo único en verde o en rojo; los negativos van entre
 * paréntesis. `mode="pct"` escribe cada fila como porcentaje sobre los ingresos de su columna.
 */
export function StatementTable({
  columns,
  rows,
  mode = "amount",
  view = "compact",
  compare = "prev",
  showAccounts = true,
  incompleteMonths = [],
  loadingMonths = [],
  revenueKey = "revenue",
  period = "month",
  labels: labelsProp,
}: {
  columns: StatementColumn[];
  rows: StatementRow[];
  mode?: StatementMode;
  view?: StatementView;
  compare?: CompareMode;
  showAccounts?: boolean;
  incompleteMonths?: string[];
  /** Meses que aún se están cargando (el del año anterior al comparar): celdas en esqueleto. */
  loadingMonths?: string[];
  revenueKey?: string;
  /** `month`: columnas del mes (statement); `quarter`/`year`: columnas `period` (statements.quarter|year). */
  period?: "month" | "quarter" | "year";
  labels?: Partial<StatementTableLabels>;
}) {
  const labels = { ...DEFAULT_STATEMENT_TABLE_LABELS, ...labelsProp };
  const tree = statementTree(rows);
  const shown = period !== "month" ? periodColumns(columns, view) : view === "wide" ? wideColumns(columns, compare) : defaultColumns(columns, compare);
  // En la vista ancha lo último (mes, trimestre, año) es lo que se mira: la tabla abre desplazada a la derecha.
  const table = useRef<HTMLTableElement>(null);
  useLayoutEffect(() => {
    const el = table.current?.parentElement;
    if (el) el.scrollLeft = view === "wide" ? el.scrollWidth : 0;
  }, [shown.length, view]);
  const [open, setOpen] = useState<Set<string>>(() => new Set(OPEN_BY_DEFAULT));
  const toggle = (k: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  // La diferencia también espera al mes con el que se compara.
  const isLoading = (c: StatementColumn) => loadingMonths.some((m) => m === c.key || (c.type === "delta" && (m === c.from || m === c.to)));
  const revenueRow = rows.find((r) => r.key === revenueKey);
  const oneDecimal = { minimumFractionDigits: 1, maximumFractionDigits: 1 };
  const isLegacy = (c: StatementColumn) => c.source === "legacy";
  const incomplete = (c: StatementColumn) => columnIncomplete(columns, c, incompleteMonths);
  const short = (m: string) => capFirst(formatMonthAxis(m).replace(".", ""));
  // «Oct 26», «4T 26, oct», «2026, ene–oct» y «Frente a sept 26»; un * si faltan compras.
  const plainHead = (c: StatementColumn): string => {
    if (c.type === "period" || (c.type === "prev" && period !== "month")) return c.span ? `${c.label}, ${c.span}` : c.label;
    if (c.type === "month" || c.type === "prev") return short(c.from);
    if (c.type === "ytd") return c.to.slice(0, 4);
    return c.label.replace(/ \(.*\)$/, "").replace(/ 20(\d\d)/, " $1");
  };
  const head = (c: StatementColumn): string => {
    if (c.type !== "delta") return plainHead(c);
    const base = columns[valueIndex(columns, c.from)];
    if (!base) return "";
    const name = plainHead(base);
    return labels.deltaHead(name.charAt(0).toLowerCase() + name.slice(1));
  };
  const headTitle = (c: StatementColumn) => (c.type === "ytd" || c.type === "quarter" ? c.label : isLegacy(c) ? labels.legacyBand : undefined);
  const incompleteShown = incompleteMonths.filter((m) => shown.some((c) => c.type !== "delta" && m >= c.from && m <= c.to));
  const legacyBand = view === "wide" && shown.some(isLegacy);

  const pctText = (p: number) => {
    const text = formatNumber(Math.abs(p), { style: "percent", ...oneDecimal });
    return p === 0 ? "–" : p < 0 ? `(${text})` : text;
  };
  const cell = (r: StatementRow, c: StatementColumn): { text: string; tone?: "good" | "bad" | "neutral" } => {
    if (c.type === "delta") {
      const d = deltaCell(r, revenueRow, valueIndex(columns, c.to), valueIndex(columns, c.from), mode, incomplete(c));
      if (d === null) return { text: "" };
      if (Math.abs(d.value) < (d.unit === "pp" ? 0.05 : 50)) return { text: "–", tone: "neutral" };
      const text = d.unit === "pp" ? `${formatNumber(d.value, { signDisplay: "exceptZero", ...oneDecimal })} pp` : formatSignedPlain(d.value);
      return { text, tone: d.tone };
    }
    const v = r.values[columns.indexOf(c)];
    if (v === null || v === undefined) return { text: "" };
    if (r.kind === "pct") return { text: pctText(v) };
    const signedV = isCost(r) ? -Math.abs(v) : v;
    if (mode === "amount") return { text: formatAccounting(signedV) };
    const base = revenueRow?.values[columns.indexOf(c)];
    return { text: base ? pctText(signedV / base) : "" };
  };

  const label = (r: StatementNode) => {
    const n = r.account;
    const named = n !== undefined && r.label !== n;
    return (
      <span className="max-w-72 truncate" title={n ? `${n} ${r.label}` : r.label}>
        {n && (showAccounts || !named) && <span className={cn("text-xs text-muted-foreground tabular-nums", named && "mr-2")}>{n}</span>}
        {named || !n ? r.label : null}
      </span>
    );
  };

  const renderRow = (r: StatementNode, depth: number): ReactElement => {
    // Los % cuelgan de su subtotal pero se ven siempre: no se pliegan.
    const pctKids = r.children.filter((c) => c.kind === "pct");
    const kids = r.children.filter((c) => c.kind !== "pct");
    const isOpen = open.has(r.key);
    const block = depth === 0 && r.kind !== "pct";
    const total = block && r.kind === "subtotal";
    const quiet = r.kind === "pct" || r.account !== undefined;
    return (
      <Fragment key={r.key}>
        <TableRow className={total ? "bg-muted hover:bg-muted has-aria-expanded:bg-muted" : stickyRow}>
          <TreeRowHead
            depth={Math.min(depth, 2)}
            open={isOpen}
            onToggle={kids.length > 0 ? () => toggle(r.key) : undefined}
            after={r.key === "unclassified" && <InfoTip label={labels.unclassifiedHintLabel}>{labels.unclassifiedHint}</InfoTip>}
            className={cn(stickyCell, block && "font-medium", quiet && "text-muted-foreground")}
          >
            {label(r)}
          </TreeRowHead>
          {shown.map((c) => {
            const { text, tone } = cell(r, c);
            return (
              <TableCell
                key={c.key}
                className={cn(
                  "text-right",
                  block && "font-medium",
                  (quiet || tone === "neutral") && "text-muted-foreground",
                  tone === "good" && "text-success",
                  tone === "bad" && "text-destructive",
                )}
              >
                {isLoading(c) ? <Skeleton className={cn("ml-auto h-4 w-12", total && "bg-background")} /> : text}
              </TableCell>
            );
          })}
        </TableRow>
        {pctKids.map((ch) => renderRow(ch, depth + 1))}
        {kids.length > 0 && isOpen && kids.map((ch) => renderRow(ch, depth + 1))}
      </Fragment>
    );
  };

  // Banda superior (vista ancha): un tramo por grupo contiguo de columnas del Holded antiguo.
  const bands: { span: number; legacy: boolean; key: string }[] = [];
  shown.forEach((c) => {
    const last = bands[bands.length - 1];
    if (last && last.legacy === isLegacy(c)) last.span += 1;
    else bands.push({ span: 1, legacy: isLegacy(c), key: c.key });
  });

  return (
    <div className="flex flex-col gap-3">
      {incompleteShown.length > 0 && (
        <p className="text-sm text-muted-foreground" role="note">
          {labels.incompleteNote(incompleteShown.map((m) => formatMonthLong(m)).join(", "))}
        </p>
      )}
      <TableCard>
        <Table ref={table} className="tabular-nums">
          <TableCaption className="sr-only">{labels.caption}</TableCaption>
          <TableHeader>
            {legacyBand && (
              <TableRow className="bg-card hover:bg-card">
                <TableHead className={stickyCell} />
                {bands.map((b) => (
                  <TableHead key={b.key} colSpan={b.span} className="text-right font-normal text-muted-foreground">
                    {b.legacy ? labels.legacyBand : ""}
                  </TableHead>
                ))}
              </TableRow>
            )}
            <TableRow className="bg-card hover:bg-card">
              <TableHead className={cn(stickyCell, "font-normal text-muted-foreground")}>{mode === "pct" ? labels.pctOfRevenue : labels.eur}</TableHead>
              {shown.map((c) => (
                <TableHead key={c.key} title={headTitle(c)} className={cn("text-right", isLegacy(c) && "font-normal text-muted-foreground")}>
                  {head(c)}
                  {incomplete(c) && <span aria-hidden>*</span>}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>{tree.map((r) => renderRow(r, 0))}</TableBody>
        </Table>
      </TableCard>
    </div>
  );
}
