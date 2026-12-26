import { Fragment, useState, type ReactNode } from "react";
import { ArrowSquareOut, CaretRight } from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Badge, type BadgeProps } from "../ui/badge";
import { SortButton } from "../molecules/sortable-table-head";
import { ariaSortOf, sortRows, useSort } from "../molecules/sort-rows";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { AgingFigures, type AgingFiguresLabels } from "./aging-figures";
import { agingFiveBuckets, type AgingFiveKey } from "./chart-data";
import { FinanceStatStrip, type FinanceStatProps } from "./finance-stat";
import { formatAccounting, formatCentsRound, formatDayShort } from "./format";
import { getLocale } from "../../lib/locale";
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
  aging: Partial<AgingFiguresLabels>;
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
  dsoHint: "Days Sales Outstanding: días medios entre la emisión de la factura y su cobro (cuentas a cobrar ÷ ventas × días del periodo).",
  invoiceTerm: (days) => `Plazo en factura: ${days}`,
  daysLate: (count) => plural(count, "día de retraso", "días de retraso"),
  byAge: "Por antigüedad",
  byAgeNote: "Según fecha de vencimiento",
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
  aging: {},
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

const METHOD_DOT: Record<FinanceBillingMethod, string> = {
  sepa: "var(--chart-1)",
  transfer: "var(--muted-foreground)",
  none: "var(--warning)",
};

/** Fecha de calendario `yyyy-MM-dd` → «18 oct» (con el año si no es el actual). */
const defaultFormatDate = (ymd: string | null | undefined): string => {
  const m = ymd ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd) : null;
  if (!m) return "—";
  const date = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const sameYear = Number(m[1]) === new Date().getFullYear();
  return new Intl.DateTimeFormat(getLocale(), sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" }).format(date);
};

/**
 * «Cobros pendientes» / «A pagar» (spec v3 §4.4): cuatro cifras (pendiente de cobro estimado, vencido, vence en 30
 * días y días medios de cobro), la antigüedad en cuatro cifras y una tabla por cliente con pendiente, vencido, factura más
 * antigua, método de cobro (de Cobros), estado y acción. Cada fila se despliega con sus documentos.
 * En «A pagar» no hay método ni días medios de cobro. `renderMethod` pinta la celda de método (la app la enlaza a
 * la cuenta de cobros); por defecto, punto de color + nombre.
 *
 * Documentos cobrados en banco (`cobrado_en_banco`, payout de Stripe aún sin conciliar en Holded): siguen en la
 * tabla con la etiqueta «En el banco», el día del ingreso en texto y sin retraso; el cliente que solo
 * tiene esos queda «en el banco», al final. `renderDocumentDetail` pinta bajo cada documento desplegado lo que la app
 * quiera (p. ej. el desglose del ingreso). `note` va encima de las cifras y solo si se pasa (sin nota por defecto:
 * la app decide; `depositedNoteText` da «X € ya están en el banco y solo falta conciliarlos en Holded»).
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
  renderMethod?: (row: ReceivableRow) => ReactNode;
  /** Fecha de calendario `yyyy-MM-dd` de los documentos desplegados. */
  formatDate?: (ymd: string | null | undefined) => string;
  /** Contenido bajo un documento desplegado (null = nada), p. ej. el desglose de su ingreso en banco. */
  renderDocumentDetail?: (doc: AgingDocument) => ReactNode;
  /**
   * Nota encima de las cifras; sin la prop, ninguna. Para lo ya cobrado en banco, p. ej.
   * `note={labels.ar.depositedNote(formatCentsRound(aging.deposited_cents))}` (o `depositedNoteText(aging)`).
   */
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
  const cancelled = aging.cancelled_cents ?? 0;
  const matched = aging.matched_unreconciled_cents ?? 0;
  // Una sola cifra de pendiente de cobro: el estimado real. Holded y lo ya cobrado sin conciliar, en la nota y el tooltip.
  const pendingStat: FinanceStatProps = ar
    ? {
        label: labels.ar.pending,
        value: formatCentsRound(real),
        note: [labels.ar.holdedNote(formatCentsRound(aging.total_cents)), ...(matched > 0 ? [labels.ar.matchedNote(formatCentsRound(matched))] : [])].join(", "),
        info: labels.ar.tip({
          holded: formatCentsRound(aging.total_cents),
          cancelled: formatCentsRound(cancelled),
          matched: formatCentsRound(matched),
          real: formatCentsRound(real),
        }),
      }
    : {
        label: labels.ap.pending,
        value: formatCentsRound(aging.total_cents),
        note: labels.ap.pendingNote({ docs: labels.invoices(docCount), contacts: labels.ap.contacts(rows.length) }),
      };

  const stats: FinanceStatProps[] = [
    pendingStat,
    {
      label: labels.overdue,
      value: formatCentsRound(overdueCents),
      negative: overdueCents > 0,
      note: overdueDocs.length > 0 ? labels.overdueNote({ docs: labels.invoices(overdueDocs.length), days: labels.daysN(oldestDays) }) : labels.nothingOverdue,
    },
    {
      label: ar ? labels.due30 : labels.ap.expected30,
      value: aging.expected_30d_cents === undefined ? "—" : formatCentsRound(aging.expected_30d_cents),
      note: labels.byDueDate,
    },
  ];
  if (ar) {
    stats.push({
      label: labels.dso,
      info: labels.dsoHint,
      value: aging.dso_days === null ? "—" : labels.daysN(Math.round(aging.dso_days)),
      note: term !== null ? labels.invoiceTerm(labels.daysN(term)) : undefined,
    });
  }

  /** Que no tenga vencimiento ya lo dice la columna Estado. */
  const oldestText = (r: ReceivableRow) => {
    if (r.max_days_overdue > 0) return labels.daysLate(r.max_days_overdue);
    return r.oldest?.due_date ? labels.dueOn(formatDayShort(r.oldest.due_date)) : null;
  };

  const method = (r: ReceivableRow) =>
    renderMethod ? (
      renderMethod(r)
    ) : (
      <span className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap text-sm leading-5 text-foreground">
        <span aria-hidden="true" className="size-2 shrink-0 rounded-full" style={{ background: METHOD_DOT[r.method] }} />
        {labels.methods[r.method]}
      </span>
    );

  const cols = ar ? 7 : 6;

  return (
    <div className="flex flex-col gap-4">
      {note != null && note !== false && <div className="-mb-1 text-xs text-muted-foreground">{note}</div>}
      <FinanceStatStrip items={stats} />
      <Card className="gap-0 overflow-hidden p-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2 px-4 pt-4">
          <h3 className="flex items-center gap-1 text-sm font-medium text-foreground">{labels.byAge}</h3>
          <span className="text-xs text-muted-foreground">{labels.byAgeNote}</span>
        </div>
        <div className="px-4 pb-4 pt-3">
          <AgingFigures
            buckets={agingFiveBuckets(aging, labels.buckets)}
            labels={{ invoices: labels.invoices, ...labels.aging }}
          />
        </div>
        {rows.length === 0 ? (
          <p className="border-t px-4 py-4 text-sm text-muted-foreground">{k.empty}</p>
        ) : (
          <div className="overflow-x-auto border-t">
            <table className="w-full border-collapse text-sm tabular-nums">
              <caption className="sr-only">{k.caption}</caption>
              <thead>
                <tr className="border-b bg-muted/50 text-xs text-muted-foreground">
                  <th scope="col" aria-sort={ariaSortOf(sort, "contact")} className="px-4 py-2 text-left font-medium">
                    <SortButton k="contact" sort={sort} onToggle={onToggle}>{k.contact}</SortButton>
                  </th>
                  <th scope="col" aria-sort={ariaSortOf(sort, "pending")} className="px-3 py-2 text-right font-medium">
                    <SortButton k="pending" sort={sort} onToggle={onToggle}>{labels.col.pending}</SortButton>
                  </th>
                  <th scope="col" aria-sort={ariaSortOf(sort, "overdue")} className="px-3 py-2 text-right font-medium">
                    <SortButton k="overdue" sort={sort} onToggle={onToggle}>{labels.col.overdue}</SortButton>
                  </th>
                  <th scope="col" aria-sort={ariaSortOf(sort, "oldest")} className="px-3 py-2 text-left font-medium">
                    <SortButton k="oldest" sort={sort} onToggle={onToggle}>{labels.col.oldest}</SortButton>
                  </th>
                  {ar && (
                    <th scope="col" aria-sort={ariaSortOf(sort, "method")} className="px-3 py-2 text-left font-medium">
                      <SortButton k="method" sort={sort} onToggle={onToggle}>{labels.col.method}</SortButton>
                    </th>
                  )}
                  <th scope="col" aria-sort={ariaSortOf(sort, "status")} className="px-3 py-2 text-left font-medium">
                    <SortButton k="status" sort={sort} onToggle={onToggle}>{labels.col.status}</SortButton>
                  </th>
                  <th scope="col" className="px-4 py-2 text-right font-medium">
                    <span className="sr-only">{labels.col.action}</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const isOpen = open === r.contact_id;
                  return (
                    <Fragment key={r.contact_id}>
                      <tr className={cn("border-b last:border-b-0", isOpen && "bg-muted/30")}>
                        <th scope="row" className="px-4 py-2 text-left font-medium text-foreground">
                          <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : r.contact_id)}
                            aria-expanded={isOpen}
                            className="inline-flex max-w-[16rem] items-center gap-2 text-left"
                          >
                            <CaretRight className={cn("size-3 shrink-0 text-muted-foreground transition-transform", isOpen && "rotate-90")} />
                            <span className="truncate">{r.contact_name}</span>
                            <span className="shrink-0 text-xs font-normal text-muted-foreground">{labels.docs(r.count)}</span>
                          </button>
                        </th>
                        <td className="whitespace-nowrap px-3 py-2 text-right text-foreground">{formatAccounting(r.pending_cents)}</td>
                        <td className={cn("whitespace-nowrap px-3 py-2 text-right", r.overdue_cents > 0 ? "font-medium text-destructive" : "text-muted-foreground")}>
                          {formatAccounting(r.overdue_cents)}
                        </td>
                        <td className="px-3 py-2 whitespace-nowrap">
                          <span className="flex gap-3">
                            {r.oldest_number}
                            <span className="text-muted-foreground">{oldestText(r)}</span>
                          </span>
                        </td>
                        {ar && <td className="whitespace-nowrap px-3 py-2">{method(r)}</td>}
                        <td className="whitespace-nowrap px-3 py-2">
                          <Badge variant={STATUS_VARIANT[r.status]}>{labels.status[r.status]}</Badge>
                        </td>
                        <td className="whitespace-nowrap px-4 py-1.5 text-right">
                          {r.oldest && (
                            <Button asChild variant="ghost" size="icon-sm" title={labels.openInHolded}>
                              <a href={holdedDocumentUrl(r.oldest, kind)} target="_blank" rel="noreferrer" aria-label={`${labels.openInHolded}: ${r.contact_name}`}>
                                <ArrowSquareOut className="size-4" />
                              </a>
                            </Button>
                          )}
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b bg-muted/30">
                          <td colSpan={cols} className="px-4 pb-2 pl-10 pt-0">
                            {r.documents.length === 0 ? (
                              <p className="py-1.5 text-sm text-muted-foreground">{labels.noDocs}</p>
                            ) : (
                              <ul className="divide-y">
                                {r.documents.map((d) => {
                                  const banked = isDeposited(d);
                                  const late = banked ? 0 : (d.days_overdue ?? 0);
                                  const detail = renderDocumentDetail?.(d);
                                  return (
                                    <li key={d.holded_id} className="py-1.5 text-sm">
                                      <div className="flex flex-wrap items-baseline gap-x-4">
                                        <a href={holdedDocumentUrl(d, kind)} target="_blank" rel="noreferrer" className="tabular-nums text-foreground underline-offset-4 hover:underline">
                                          {d.number}
                                        </a>
                                        <span className="text-xs text-muted-foreground">{formatDate(d.date)}</span>
                                        <span className={cn("text-xs", late > 0 ? "text-destructive" : "text-muted-foreground")}>
                                          {d.due_date ? labels.dueOn(formatDate(d.due_date)) : labels.noDue}
                                          {late > 0 && `, ${labels.daysLate(late)}`}
                                        </span>
                                        {banked && (
                                          <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                                            <Badge variant={STATUS_VARIANT.deposited}>{labels.status.deposited}</Badge>
                                            {labels.depositedFlag(d.deposit?.arrival_date ? formatDate(d.deposit.arrival_date) : null)}
                                          </span>
                                        )}
                                        {d.flags
                                          .filter((f): f is Exclude<DocumentFlag, "sin_vencimiento" | "cobrado_en_banco"> => f !== "sin_vencimiento" && f !== "cobrado_en_banco")
                                          .map((f) => (
                                            <span key={f} className="text-xs text-muted-foreground">
                                              {labels.flag[f]}
                                            </span>
                                          ))}
                                        <span className="ml-auto tabular-nums text-foreground">{formatCentsRound(d.pending_cents)}</span>
                                      </div>
                                      {detail != null && detail !== false && <div className="mt-1.5">{detail}</div>}
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
