import { useState } from "react";
import { ArrowSquareOut, CaretDown } from "@phosphor-icons/react";
import { defaultRenderLink, type RenderLink } from "../../lib/render-link";
import { cn } from "../../lib/utils";
import { SortableTableHead } from "../molecules/sortable-table-head";
import { sortRows, useSort } from "../molecules/sort-rows";
import { TableCard } from "../molecules/table-card";
import type { BadgeProps } from "../../lib/props";
import { Badge } from "../ui/badge";
import { Button, buttonVariants } from "../ui/button";
import { CardContent, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { formatAccounting } from "./format";
import type { FinanceAlert } from "./types";

const VISIBLE = 5;

const SEVERITY_RANK: Record<FinanceAlert["severity"], number> = { high: 0, medium: 1, low: 2 };

const VARIANT: Record<FinanceAlert["severity"], BadgeProps["variant"]> = {
  high: "destructive",
  medium: "warning",
  low: "secondary",
};

export interface AlertsTableLabels {
  title: string;
  amountHeader: string;
  /** Cabeceras ordenables de la tabla. */
  typeHeader: string;
  descriptionHeader: string;
  actionHeader: string;
  empty: string;
  showLess: string;
  showMore: (count: number) => string;
  severity: Record<FinanceAlert["severity"], string>;
  /** Gravedad dicha tras el tipo, solo para lectores de pantalla (a la vista, es el color de la etiqueta). */
  severityHint: (severity: string) => string;
}

export const DEFAULT_ALERTS_TABLE_LABELS: AlertsTableLabels = {
  title: "Alertas",
  amountHeader: "Importe €",
  typeHeader: "Tipo",
  descriptionHeader: "Descripción",
  actionHeader: "Acción",
  empty: "Sin alertas abiertas.",
  showLess: "Ver menos",
  showMore: (count) => `Ver ${count} más`,
  severity: { high: "Alta", medium: "Media", low: "Baja" },
  severityHint: (severity) => `, gravedad ${severity.toLowerCase()}`,
};

function Action({ action, renderLink }: { action: NonNullable<FinanceAlert["action"]>; renderLink: RenderLink }) {
  const className = cn(buttonVariants({ variant: "link", size: "sm" }), "px-0 has-data-[icon=inline-end]:pr-0");
  return action.external || /^https?:\/\//.test(action.href) ? (
    <a href={action.href} target="_blank" rel="noreferrer" className={className}>
      {action.label}
      <ArrowSquareOut data-icon="inline-end" />
    </a>
  ) : (
    renderLink({ href: action.href, className, children: action.label })
  );
}

/**
 * Alertas de Finanzas: tipo, descripción, importe y acción, en el orden de la API (por importe en juego). Se ven
 * cinco y el resto se despliega; las cabeceras ordenan antes de plegar.
 */
export function AlertsTable({
  alerts,
  total,
  className,
  title,
  renderLink = defaultRenderLink,
  labels: labelsProp,
}: {
  alerts: FinanceAlert[];
  total?: number;
  className?: string;
  title?: string;
  renderLink?: RenderLink;
  labels?: Partial<AlertsTableLabels>;
}) {
  const labels: AlertsTableLabels = { ...DEFAULT_ALERTS_TABLE_LABELS, ...labelsProp, severity: { ...DEFAULT_ALERTS_TABLE_LABELS.severity, ...labelsProp?.severity } };
  const [open, setOpen] = useState(false);
  const { sort, onToggle } = useSort<"type" | "title" | "amount">();
  const sorted = sortRows(alerts, sort, {
    // Sin tipo, por gravedad (alta primero).
    type: (a) => a.type ?? `${SEVERITY_RANK[a.severity]}`,
    title: (a) => a.title,
    amount: (a) => a.amount_cents,
  });
  const shown = open ? sorted : sorted.slice(0, VISIBLE);

  const badge = (a: FinanceAlert) => (
    <Badge variant={VARIANT[a.severity]}>
      {a.type ?? labels.severity[a.severity]}
      {a.type && <span className="sr-only">{labels.severityHint(labels.severity[a.severity])}</span>}
    </Badge>
  );

  return (
    <TableCard className={className}>
      <CardHeader>
        <CardTitle>
          {title ?? labels.title} <span className="font-normal text-muted-foreground tabular-nums">{Math.max(total ?? 0, alerts.length)}</span>
        </CardTitle>
      </CardHeader>
      {alerts.length === 0 ? (
        <CardContent className="pb-(--card-spacing) text-muted-foreground">{labels.empty}</CardContent>
      ) : (
        <Table>
          <TableCaption className="sr-only">{title ?? labels.title}</TableCaption>
          <TableHeader>
            <TableRow>
              <SortableTableHead k="type" sort={sort} onToggle={onToggle} className="w-0 max-sm:hidden">
                {labels.typeHeader}
              </SortableTableHead>
              <SortableTableHead k="title" sort={sort} onToggle={onToggle} className="max-sm:pl-(--card-spacing)">
                {labels.descriptionHeader}
              </SortableTableHead>
              <SortableTableHead k="amount" sort={sort} onToggle={onToggle} className="w-0 text-right max-sm:pr-(--card-spacing)">
                {labels.amountHeader}
              </SortableTableHead>
              <TableHead className="w-0 max-sm:hidden">
                <span className="sr-only">{labels.actionHeader}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="max-sm:hidden">{badge(a)}</TableCell>
                {/* En el móvil, el tipo y la acción van con la descripción. */}
                <TableCell className="whitespace-normal max-sm:pl-(--card-spacing)">
                  <div className="mb-1 sm:hidden">{badge(a)}</div>
                  <p>{a.title}</p>
                  {a.detail && <p className="text-muted-foreground">{a.detail}</p>}
                  {a.action && (
                    <div className="sm:hidden">
                      <Action action={a.action} renderLink={renderLink} />
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right tabular-nums max-sm:pr-(--card-spacing)">
                  {a.amount_cents !== null ? formatAccounting(a.amount_cents) : ""}
                </TableCell>
                <TableCell className="py-0 text-right max-sm:hidden">{a.action && <Action action={a.action} renderLink={renderLink} />}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
      {alerts.length > VISIBLE && (
        <CardFooter className="justify-center">
          <Button variant="ghost" size="sm" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
            {open ? labels.showLess : labels.showMore(alerts.length - shown.length)}
            <CaretDown data-icon="inline-end" className={cn("transition-transform", open && "rotate-180")} />
          </Button>
        </CardFooter>
      )}
    </TableCard>
  );
}
