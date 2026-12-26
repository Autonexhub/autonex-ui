import { Fragment, useState, type ReactNode } from "react";
import { ArrowSquareOut } from "@phosphor-icons/react";
import { formatDay } from "../../lib/format";
import { getLocale } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { sortRows, useSort } from "../molecules/sort-rows";
import { SortableTableHead } from "../molecules/sortable-table-head";
import { StatCard, StatCardGrid } from "../molecules/stat-card";
import { RowToggle, TableCard, TableRowHead } from "../molecules/table-card";
import type { BadgeProps } from "../../lib/props";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { agingFiveBuckets, type AgingFiveKey } from "./chart-data";
import { formatAccounting, formatCentsRound } from "./format";
import { invoiceTermDays, isDeposited, receivableRows, type ReceivableRow, type ReceivableStatus } from "./receivables";
import type { AgingDocument, DocumentFlag, FinanceAging, FinanceBillingMethod } from "./types";

/** Orden del estado al ordenar por esa columna: de lo más urgente a lo informativo. */
const STATUS_RANK: Record<ReceivableStatus, number> = {
  overdue: 0,
  unreconciled: 1,
  test_amount: 2,
  no_due: 3,
  on_time: 4,
  deposited: 5,
};

type RowSortKey = "contact" | "pending" | "overdue" | "oldest" | "method" | "status";

const STATUS_VARIANT: Record<ReceivableStatus, BadgeProps["variant"]> = {
  overdue: "destructive",
  unreconciled: "warning",
  test_amount: "secondary",
  no_due: "secondary",
  on_time: "success",
  deposited: "info",
};

export interface ReceivablesPanelLabels {
  ar: {
    pending: string;
    holdedNote: (amount: string) => string;
    matchedNote: (amount: string) => string;
    /** Tooltip del pendiente de cobro estimado. */
    tip: (v: { holded: string; cancelled: string; matched: string; real: string }) => string;
    caption: string;
    contact: string;
    empty: string;
    /** Texto para la nota de lo ya cobrado en banco («1.428 € ya están en el banco…»); lo usa `depositedNoteText`. */
    depositedNote: (amount: string) => string;
  };
  ap: {
    pending: string;
    pendingNote: (v: { docs: string; contacts: string }) => string;
    contacts: (count: number) => string;
    expected30: string;
    caption: string;
    contact: string;
    empty: string;
  };
  invoices: (count: number) => string;
  daysN: (count: number) => string;
  overdue: string;
  overdueNote: (v: { docs: string; days: string }) => string;
  nothingOverdue: string;
  due30: string;
  byDueDate: string;
  dso: string;
  dsoHint: string;
  invoiceTerm: (days: string) => string;
  daysLate: (count: number) => string;
  byAge: string;
  byAgeNote: string;
  /** Lo que no vence, bajo la antigüedad: «Sin vencimiento: 200 € en 1 factura». */
  noDueTotal: (amount: string, docs: string) => string;
  buckets: Record<AgingFiveKey, string>;
  col: { pending: string; overdue: string; oldest: string; method: string; status: string; action: string };
  status: Record<ReceivableStatus, string>;
  flag: Record<Exclude<DocumentFlag, "sin_vencimiento" | "cobrado_en_banco">, string>;
  /** Etiqueta del documento cobrado en banco; `date` = día del ingreso ya formateado, null si no viene. */
  depositedFlag: (date: string | null) => string;
  noDocs: string;
  docs: (count: number) => string;
  dueOn: (date: string) => string;
  noDue: string;
  openInHolded: string;
  methods: Record<FinanceBillingMethod, string>;
}

const plural = (n: number, one: string, other: string) => `${n} ${n === 1 ? one : other}`;

export const DEFAULT_RECEIVABLES_PANEL_LABELS: ReceivablesPanelLabels = {
  ar: {
    pending: "Pendiente de cobro",
    holdedNote: (amount) => `${amount} en Holded`,
    matchedNote: (amount) => `${amount} ya cobrados sin conciliar`,
    tip: ({ holded, cancelled, matched, real }) => `En Holded: ${holded}\nMenos anuladas: ${cancelled}\nMenos ya cobradas sin conciliar: ${matched}\nPendiente de cobro estimado: ${real}`,
    caption: "Cobros pendientes por cliente",
    contact: "Cliente",
    empty: "Sin facturas pendientes de cobro.",
    depositedNote: (amount) => `${amount} ya están en el banco y solo falta conciliarlos en Holded`,
  },
  ap: {
    pending: "Pendiente de pago",
    pendingNote: ({ docs, contacts }) => `${docs} de ${contacts}`,
    contacts: (count) => plural(count, "proveedor", "proveedores"),
    expected30: "A pagar en 30 días",
    caption: "Pagos pendientes por proveedor",
    contact: "Proveedor",
    empty: "Sin compras pendientes de pago.",
  },
  invoices: (count) => plural(count, "factura", "facturas"),
  daysN: (count) => plural(count, "día", "días"),
  overdue: "Vencido",
  overdueNote: ({ docs, days }) => `${docs}, la más antigua hace ${days}`,
  nothingOverdue: "Nada vencido",
  due30: "Vence en 30 días",
  byDueDate: "Por vencimiento de factura",
  dso: "Días medios de cobro",
  dsoHint: "Días que pasan de media entre emitir la factura y cobrarla: lo pendiente de cobro, entre las ventas, por los días del periodo.",
  invoiceTerm: (days) => `Plazo en factura: ${days}`,
  daysLate: (count) => plural(count, "día de retraso", "días de retraso"),
  byAge: "Por antigüedad",
  byAgeNote: "Según la fecha de vencimiento",
  noDueTotal: (amount, docs) => `Sin vencimiento: ${amount} en ${docs}`,
  buckets: { por_vencer: "Por vencer", "1_30": "1–30 días", "31_60": "31–60 días", "60_mas": "Más de 60 días", sin_vencimiento: "Sin vencimiento" },
  col: { pending: "Pendiente", overdue: "Vencido", oldest: "Más antigua", method: "Método", status: "Estado", action: "Acción" },
  status: { overdue: "Vencida", unreconciled: "Posible cobro sin conciliar", test_amount: "Importe de prueba", no_due: "Sin vencimiento", on_time: "En plazo", deposited: "En el banco" },
  flag: { posible_cobro_sin_conciliar: "Posible cobro sin conciliar", importe_de_prueba: "Importe de prueba", anulada: "Anulada" },
  depositedFlag: (date) => (date ? `Ingresada el ${date}, falta conciliar en Holded` : "Falta conciliar en Holded"),
  noDocs: "Sin documentos pendientes.",
  docs: (count) => plural(count, "documento", "documentos"),
  dueOn: (date) => `Vence el ${date}`,
  noDue: "Sin vencimiento",
  openInHolded: "Abrir en Holded",
  methods: { sepa: "SEPA", transfer: "Transferencia", none: "Sin método" },
};

/**
 * Enlace al documento en Holded. Si la API manda `holded_url`, manda ella; si no, la ficha de la factura
 * o compra en la web de Holded por su id.
 */
export function holdedDocumentUrl(doc: Pick<AgingDocument, "holded_id"> & { holded_url?: string | null }, kind: "receivable" | "payable"): string {
  if (doc.holded_url) return doc.holded_url;
  return kind === "receivable"
    ? `https://app.holded.com/sales/revenue#open:invoice-${encodeURIComponent(doc.holded_id)}`
    : `https://app.holded.com/expenses/list#open:purchase-${encodeURIComponent(doc.holded_id)}`;
}

/**
 * Texto de la nota de «Cobros pendientes» para lo ya ingresado en banco (`deposited_cents`), o null si no hay nada.
 * El panel no la pinta solo: pásala en `note`.
 */
export function depositedNoteText(aging: Pick<FinanceAging, "deposited_cents">, label: (amount: string) => string = DEFAULT_RECEIVABLES_PANEL_LABELS.ar.depositedNote): string | null {
  const cents = aging.deposited_cents ?? 0;
  return cents > 0 ? label(formatCentsRound(cents)) : null;
}

/** Fecha de calendario `yyyy-MM-dd` → «18 oct» (con el año si no es el actual). */
const defaultFormatDate = (ymd: string | null | undefined): string => {
  const m = ymd ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd) : null;
  if (!m) return "—";
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const sameYear = Number(m[1]) === new Date().getFullYear();
  return new Intl.DateTimeFormat(getLocale(), sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" }).format(date);
};

/**
 * «Cobros pendientes» / «A pagar»: las cifras, la antigüedad de la deuda y una tabla por cliente. Cada cliente se
 * despliega en sus documentos, uno por fila y con sus importes en las mismas columnas.
 *
 * Lo ya cobrado en banco y sin conciliar en Holded (`cobrado_en_banco`) sigue en la tabla como «En el banco», con el
 * día del ingreso y sin retraso; el cliente que solo tiene de eso va al final.
 */
export function ReceivablesPanel({
  aging,
  kind,
  renderMethod,
  formatDate = defaultFormatDate,
  renderDocumentDetail,
  note,
  labels: labelsProp,
}: {
  aging: FinanceAging;
  kind: "receivable" | "payable";
  /** Celda del método de cobro, por si la app la enlaza a la cuenta de cobros. */
  renderMethod?: (row: ReceivableRow) => ReactNode;
  /** Fecha de calendario `yyyy-MM-dd` de los documentos desplegados. */
  formatDate?: (ymd: string | null | undefined) => string;
  /** Lo que la app quiera bajo un documento desplegado (null = nada), p. ej. el desglose de su ingreso en banco. */
  renderDocumentDetail?: (doc: AgingDocument) => ReactNode;
  /** Nota encima de las cifras. Para lo ya cobrado en banco, `depositedNoteText(aging)`. */
  note?: ReactNode;
  /** Textos; los grupos (`ar`, `status`, `flag`…) se completan con los de por defecto, también las claves nuevas. */
  labels?: { [K in keyof ReceivablesPanelLabels]?: ReceivablesPanelLabels[K] extends (...args: never[]) => unknown ? ReceivablesPanelLabels[K] : Partial<ReceivablesPanelLabels[K]> };
}) {
  const labels: ReceivablesPanelLabels = {
    ...DEFAULT_RECEIVABLES_PANEL_LABELS,
    ...labelsProp,
    ar: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.ar, ...labelsProp?.ar },
    ap: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.ap, ...labelsProp?.ap },
    buckets: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.buckets, ...labelsProp?.buckets },
    col: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.col, ...labelsProp?.col },
    status: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.status, ...labelsProp?.status },
    flag: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.flag, ...labelsProp?.flag },
    methods: { ...DEFAULT_RECEIVABLES_PANEL_LABELS.methods, ...labelsProp?.methods },
  };
  const ar = kind === "receivable";
  const k = labels[ar ? "ar" : "ap"];
  const baseRows = receivableRows(aging, ar ? aging.methods_by_contact : {});
  const [open, setOpen] = useState<string | null>(null);
  const { sort, onToggle } = useSort<RowSortKey>();
  const rows = sortRows(baseRows, sort, {
    contact: (r) => r.contact_name,
    pending: (r) => r.pending_cents,
    overdue: (r) => r.overdue_cents,
    // Vencimiento de la más antigua (o su fecha si no vence): ascendente = la que más tiempo lleva.
    oldest: (r) => r.oldest?.due_date ?? r.oldest_date ?? null,
    method: (r) => labels.methods[r.method],
    status: (r) => STATUS_RANK[r.status],
  });

  const docs = aging.documents.filter((d) => !d.flags.includes("anulada"));
  // Las cobradas en banco no cuentan como vencidas aunque Holded las tenga con retraso.
  const overdueDocs = docs.filter((d) => (d.days_overdue ?? 0) > 0 && !isDeposited(d));
  const overdueCents = rows.reduce((s, r) => s + r.overdue_cents, 0);
  const oldestDays = Math.max(0, ...rows.map((r) => r.max_days_overdue));
  const docCount = rows.reduce((s, r) => s + r.count, 0);
  const term = ar ? invoiceTermDays(docs) : null;

  const real = aging.estimated_real_cents ?? aging.total_cents;
  const matched = aging.matched_unreconciled_cents ?? 0;
  const buckets = agingFiveBuckets(aging, labels.buckets);
  const noDue = buckets.find((b) => b.key === "sin_vencimiento");

  const lateText = (due: string | null | undefined, days: number, format: (ymd: string) => string) =>
    [due ? labels.dueOn(format(due)) : null, days > 0 ? labels.daysLate(days) : null].filter(Boolean).join(", ");

  const method = (r: ReceivableRow) =>
    renderMethod ? renderMethod(r) : r.method === "none" ? <Badge variant="warning">{labels.methods.none}</Badge> : labels.methods[r.method];

  const documentRow = (d: AgingDocument) => {
    const banked = isDeposited(d);
    const late = banked ? 0 : (d.days_overdue ?? 0);
    const detail = renderDocumentDetail?.(d);
    const flags = d.flags.filter((f): f is keyof ReceivablesPanelLabels["flag"] => f !== "sin_vencimiento" && f !== "cobrado_en_banco");
    return (
      <Fragment key={d.holded_id}>
        <TableRow>
          <TableCell>
            <div className="pl-5">
              <a href={holdedDocumentUrl(d, kind)} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                {d.number}
              </a>
              <p className="text-xs text-muted-foreground">{formatDate(d.date)}</p>
            </div>
          </TableCell>
          <TableCell className="text-right">{formatAccounting(d.pending_cents)}</TableCell>
          <TableCell className={cn("text-right", late > 0 ? "text-destructive" : "text-muted-foreground")}>
            {formatAccounting(late > 0 ? d.pending_cents : 0)}
          </TableCell>
          <TableCell className="text-muted-foreground">{lateText(d.due_date, late, formatDate) || labels.noDue}</TableCell>
          {ar && <TableCell />}
          <TableCell colSpan={2} className="text-muted-foreground">
            {banked && <Badge variant={STATUS_VARIANT.deposited}>{labels.status.deposited}</Badge>}
            {banked && <p className="text-xs">{labels.depositedFlag(d.deposit?.arrival_date ? formatDate(d.deposit.arrival_date) : null)}</p>}
            {flags.map((f) => labels.flag[f]).join(", ")}
          </TableCell>
        </TableRow>
        {detail != null && detail !== false && (
          <TableRow>
            <TableCell colSpan={ar ? 7 : 6} className="whitespace-normal">
              <div className="pl-5">{detail}</div>
            </TableCell>
          </TableRow>
        )}
      </Fragment>
    );
  };

  return (
    <div className="flex flex-col gap-6">
      {note != null && note !== false && <div className="text-sm text-muted-foreground">{note}</div>}
      <StatCardGrid>
        {ar ? (
          // Una sola cifra de pendiente: el estimado real. Lo que dice Holded y lo ya cobrado sin conciliar, en palabras.
          <StatCard
            label={labels.ar.pending}
            value={formatCentsRound(real)}
            hint={[labels.ar.holdedNote(formatCentsRound(aging.total_cents)), ...(matched > 0 ? [labels.ar.matchedNote(formatCentsRound(matched))] : [])].join(", ")}
            info={labels.ar.tip({
              holded: formatCentsRound(aging.total_cents),
              cancelled: formatCentsRound(aging.cancelled_cents ?? 0),
              matched: formatCentsRound(matched),
              real: formatCentsRound(real),
            })}
          />
        ) : (
          <StatCard
            label={labels.ap.pending}
            value={formatCentsRound(aging.total_cents)}
            hint={labels.ap.pendingNote({ docs: labels.invoices(docCount), contacts: labels.ap.contacts(rows.length) })}
          />
        )}
        <StatCard
          label={labels.overdue}
          value={formatCentsRound(overdueCents)}
          negative={overdueCents > 0}
          hint={overdueDocs.length > 0 ? labels.overdueNote({ docs: labels.invoices(overdueDocs.length), days: labels.daysN(oldestDays) }) : labels.nothingOverdue}
        />
        <StatCard
          label={ar ? labels.due30 : labels.ap.expected30}
          value={aging.expected_30d_cents === undefined ? "—" : formatCentsRound(aging.expected_30d_cents)}
          hint={labels.byDueDate}
        />
        {ar && (
          <StatCard
            label={labels.dso}
            info={labels.dsoHint}
            value={aging.dso_days === null ? "—" : labels.daysN(Math.round(aging.dso_days))}
            hint={term !== null ? labels.invoiceTerm(labels.daysN(term)) : undefined}
          />
        )}
      </StatCardGrid>
      <section className="flex flex-col gap-3">
        <div>
          <h3 className="text-base font-medium">{labels.byAge}</h3>
          <p className="text-sm text-muted-foreground">{labels.byAgeNote}</p>
        </div>
        <StatCardGrid>
          {buckets
            .filter((b) => b !== noDue)
            .map((b) => (
              <StatCard
                key={b.key}
                label={b.label}
                value={formatCentsRound(b.cents)}
                negative={b.key !== "por_vencer" && b.cents > 0}
                hint={labels.invoices(b.count ?? 0)}
              />
            ))}
        </StatCardGrid>
        {noDue && noDue.cents > 0 && (
          <p className="text-sm text-muted-foreground tabular-nums">{labels.noDueTotal(formatCentsRound(noDue.cents), labels.invoices(noDue.count ?? 0))}</p>
        )}
      </section>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{k.empty}</p>
      ) : (
        <TableCard>
          <Table className="tabular-nums">
            <TableCaption className="sr-only">{k.caption}</TableCaption>
            <TableHeader>
              <TableRow>
                <SortableTableHead k="contact" sort={sort} onToggle={onToggle}>{k.contact}</SortableTableHead>
                <SortableTableHead k="pending" sort={sort} onToggle={onToggle} className="text-right">{labels.col.pending}</SortableTableHead>
                <SortableTableHead k="overdue" sort={sort} onToggle={onToggle} className="text-right">{labels.col.overdue}</SortableTableHead>
                <SortableTableHead k="oldest" sort={sort} onToggle={onToggle}>{labels.col.oldest}</SortableTableHead>
                {ar && <SortableTableHead k="method" sort={sort} onToggle={onToggle}>{labels.col.method}</SortableTableHead>}
                <SortableTableHead k="status" sort={sort} onToggle={onToggle}>{labels.col.status}</SortableTableHead>
                <TableHead className="w-0">
                  <span className="sr-only">{labels.col.action}</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => {
                const isOpen = open === r.contact_id;
                return (
                  <Fragment key={r.contact_id}>
                    <TableRow>
                      <TableRowHead>
                        <RowToggle open={isOpen} onClick={() => setOpen(isOpen ? null : r.contact_id)}>
                          <span className="max-w-64 truncate">{r.contact_name}</span>
                          <span className="font-normal text-muted-foreground">{labels.docs(r.count)}</span>
                        </RowToggle>
                      </TableRowHead>
                      <TableCell className="text-right">{formatAccounting(r.pending_cents)}</TableCell>
                      <TableCell className={cn("text-right", r.overdue_cents > 0 ? "font-medium text-destructive" : "text-muted-foreground")}>
                        {formatAccounting(r.overdue_cents)}
                      </TableCell>
                      <TableCell>
                        {r.oldest_number}
                        <p className="text-xs text-muted-foreground">
                          {r.max_days_overdue > 0 ? labels.daysLate(r.max_days_overdue) : lateText(r.oldest?.due_date, 0, formatDay)}
                        </p>
                      </TableCell>
                      {ar && <TableCell>{method(r)}</TableCell>}
                      <TableCell>
                        <Badge variant={STATUS_VARIANT[r.status]}>{labels.status[r.status]}</Badge>
                      </TableCell>
                      <TableCell className="py-0">
                        {r.oldest && (
                          <Button asChild variant="ghost" size="icon-sm" title={labels.openInHolded}>
                            <a href={holdedDocumentUrl(r.oldest, kind)} target="_blank" rel="noreferrer" aria-label={`${labels.openInHolded}: ${r.contact_name}`}>
                              <ArrowSquareOut />
                            </a>
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                    {isOpen &&
                      (r.documents.length > 0 ? (
                        r.documents.map(documentRow)
                      ) : (
                        <TableRow>
                          <TableCell colSpan={ar ? 7 : 6} className="text-muted-foreground">
                            {labels.noDocs}
                          </TableCell>
                        </TableRow>
                      ))}
                  </Fragment>
                );
              })}
            </TableBody>
          </Table>
        </TableCard>
      )}
    </div>
  );
}
