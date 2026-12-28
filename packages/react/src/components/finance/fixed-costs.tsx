import { useState } from "react";
import { CaretDown, Lightbulb, PencilSimple, Plus, Trash, Warning } from "@phosphor-icons/react";
import { actionBelow } from "../../lib/action-below";
import { cn } from "../../lib/utils";
import { sortRows, useSort } from "../molecules/sort-rows";
import { SortableTableHead } from "../molecules/sortable-table-head";
import { TableRowHead, flushTable, flushTableRoom } from "../molecules/table-card";
import { Alert, AlertDescription } from "../ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "../ui/alert-dialog";
import { Button } from "../ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "../ui/item";
import { Progress } from "../ui/progress";
import { Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "../ui/table";
import { fixedCostBars } from "./forecast-view";
import { formatCentsRound, formatMonthAxis } from "./format";
import { COST_CATEGORIES, type CostCategory, type FinancePlan, type PlanSuggestion, type RecurringCost, type RecurringFrequency } from "./types";

/** Sugerencias a la vista antes de «Ver N más». */
const VISIBLE_SUGGESTIONS = 5;

/** Nombre de cada categoría de coste (la API manda el suyo en `by_category[].label`, que manda). */
export const DEFAULT_COST_CATEGORY_LABELS: Record<CostCategory, string> = {
  cogs_saas: "Coste de servir (SaaS)",
  cogs_servicios: "Coste directo de servicios",
  comercial: "Ventas y marketing",
  id: "I+D",
  general: "Generales y administración",
  personal: "Personal",
  tributos: "Tributos",
  financiero: "Gastos financieros",
  otros: "Otros gastos",
};

export const DEFAULT_FREQUENCY_LABELS: Record<RecurringFrequency, string> = {
  monthly: "Mensual",
  quarterly: "Trimestral",
  yearly: "Anual",
};

export interface FixedCostsLabels {
  categories: Record<CostCategory, string>;
  frequencies: Record<RecurringFrequency, string>;
  fixedTitle: string;
  addFixed: string;
  fixedEmpty: string;
  personalReminder: string;
  fallback: (amount: string) => string;
  perMonthAmount: (amount: string) => string;
  perYearAmount: (amount: string) => string;
  /** Lo que pesa una categoría sobre el total, para lectores de pantalla. */
  share: (category: string) => string;
  /** Cabeceras que ordenan los costes dentro de cada categoría. */
  costHeader: string;
  dayHeader: string;
  /** El día, junto a la frecuencia: en el móvil no hay columna para él. */
  onDay: (day: number) => string;
  amountHeader: string;
  actionHeader: string;
  until: (month: string) => string;
  paused: string;
  editCost: (name: string) => string;
  deleteCost: (name: string) => string;
  suggestionsToggle: (count: number) => string;
  suggestionsHint: string;
  seenMonths: (count: number) => string;
  approxPerMonth: (amount: string) => string;
  add: string;
  addAll: (count: number) => string;
  showLess: string;
  showMore: (count: number) => string;
  confirmTitle: (count: number) => string;
  confirmDesc: string;
  confirmTotal: (amount: string) => string;
  confirmCogs: string;
  cancel: string;
}

export const DEFAULT_FIXED_COSTS_LABELS: FixedCostsLabels = {
  categories: DEFAULT_COST_CATEGORY_LABELS,
  frequencies: DEFAULT_FREQUENCY_LABELS,
  fixedTitle: "Costes fijos",
  addFixed: "Añadir coste fijo",
  fixedEmpty: "Sin costes fijos registrados.",
  personalReminder: "Personal: las nóminas y las cuotas de autónomos de los socios no están en Holded. Añádelas aquí.",
  fallback: (amount) => `Sin costes fijos cargados, la previsión usa el gasto medio del histórico: ${amount} al mes, estimado y sin personal.`,
  perMonthAmount: (amount) => `${amount} al mes`,
  perYearAmount: (amount) => `${amount} al año, sin IVA`,
  share: (category) => `Peso de ${category} sobre el total`,
  costHeader: "Coste",
  dayHeader: "Día",
  onDay: (day) => `día ${day}`,
  amountHeader: "Al mes",
  actionHeader: "Acciones",
  until: (month) => `hasta ${month}`,
  paused: "en pausa",
  editCost: (name) => `Editar ${name}`,
  deleteCost: (name) => `Eliminar ${name}`,
  suggestionsToggle: (count) => `Sugerencias del histórico (${count})`,
  suggestionsHint: "Proveedores con cargos en 3 meses o más, con su media mensual.",
  seenMonths: (count) => `${count} ${count === 1 ? "mes" : "meses"} con cargos`,
  approxPerMonth: (amount) => `Unos ${amount} al mes`,
  add: "Añadir",
  addAll: (count) => `Añadir las ${count}`,
  showLess: "Ver menos",
  showMore: (count) => `Ver ${count} más`,
  confirmTitle: (count) => `¿Añadir estos ${count} costes fijos?`,
  confirmDesc: "Se darán de alta como mensuales, día 1, con IVA del 21 % y desde este mes. Podrás editarlos después.",
  confirmTotal: (amount) => `Total: ${amount} al mes`,
  confirmCogs: "Los que son coste de servir se descuentan del porcentaje de coste de servir de los escenarios: no se cuentan dos veces.",
  cancel: "Cancelar",
};

/**
 * Costes fijos del plan: el total al mes, los costes por categoría (con lo que pesa cada una) y las sugerencias que
 * salen del histórico. Coste, día e importe ordenan dentro de cada categoría; las categorías no cambian de sitio.
 * Los diálogos y las llamadas los pone la página.
 */
export function FixedCosts({
  fixedCosts,
  suggestions,
  onAdd,
  onEdit,
  onDelete,
  onAddSuggestion,
  onAddSuggestions,
  className,
  labels: labelsProp,
}: {
  fixedCosts: FinancePlan["fixed_costs"];
  suggestions: PlanSuggestion[];
  onAdd: () => void;
  onEdit: (c: RecurringCost) => void;
  onDelete: (c: RecurringCost) => void;
  onAddSuggestion: (s: PlanSuggestion) => void;
  /** «Añadir las N»: da de alta de golpe las sugerencias que se ven. */
  onAddSuggestions?: (s: PlanSuggestion[]) => Promise<unknown> | void;
  className?: string;
  labels?: Partial<FixedCostsLabels>;
}) {
  const labels: FixedCostsLabels = {
    ...DEFAULT_FIXED_COSTS_LABELS,
    ...labelsProp,
    categories: { ...DEFAULT_COST_CATEGORY_LABELS, ...labelsProp?.categories },
    frequencies: { ...DEFAULT_FREQUENCY_LABELS, ...labelsProp?.frequencies },
  };
  const [allSuggestions, setAllSuggestions] = useState(false);
  const [confirmAll, setConfirmAll] = useState(false);
  const shownSuggestions = allSuggestions ? suggestions : suggestions.slice(0, VISIBLE_SUGGESTIONS);
  const totals = new Map(fixedCosts.by_category.filter((c) => c.monthly_cents !== 0).map((c) => [c.category, c]));
  const items = fixedCosts.items;
  const cats = COST_CATEGORIES.filter((c) => totals.has(c) || items.some((i) => i.category === c));
  const share = new Map(fixedCostBars(items).map((b) => [b.category, b.pct]));
  const notices = [
    fixedCosts.using_history_fallback && fixedCosts.fallback_monthly_cents !== undefined && labels.fallback(formatCentsRound(fixedCosts.fallback_monthly_cents)),
    !items.some((i) => i.category === "personal" && i.active) && (fixedCosts.note ?? labels.personalReminder),
  ].filter(Boolean);
  const monthly = (c: RecurringCost) => c.monthly_equivalent_cents ?? c.amount_cents;
  const { sort, onToggle } = useSort<"name" | "day" | "amount">();

  return (
    <Card id="costes-fijos" className={cn("scroll-mt-20", className)}>
      <CardHeader>
        <CardDescription>
          <h2>{labels.fixedTitle}</h2>
        </CardDescription>
        <CardTitle className="col-start-1 text-2xl font-semibold tabular-nums">{labels.perMonthAmount(formatCentsRound(fixedCosts.monthly_total_cents))}</CardTitle>
        <p className="col-start-1 text-xs text-muted-foreground tabular-nums">
          {labels.perYearAmount(formatCentsRound(fixedCosts.annual_total_cents ?? fixedCosts.monthly_total_cents * 12))}
        </p>
        <CardAction className={actionBelow}>
          <Button onClick={onAdd}>
            <Plus data-icon="inline-start" />
            {labels.addFixed}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        {notices.length > 0 && (
          <Alert variant="warning">
            <Warning weight="fill" />
            <AlertDescription>
              {notices.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </AlertDescription>
          </Alert>
        )}

        {items.length === 0 ? (
          <p className="text-muted-foreground">{labels.fixedEmpty}</p>
        ) : (
          <div className={flushTableRoom}>
            <Table className={cn("tabular-nums", flushTable)}>
              <TableCaption className="sr-only">{labels.fixedTitle}</TableCaption>
              <TableHeader>
                <TableRow>
                  <SortableTableHead k="name" sort={sort} onToggle={onToggle}>{labels.costHeader}</SortableTableHead>
                  <SortableTableHead k="day" sort={sort} onToggle={onToggle} className="max-sm:hidden">{labels.dayHeader}</SortableTableHead>
                  <SortableTableHead k="amount" sort={sort} onToggle={onToggle} className="text-right">{labels.amountHeader}</SortableTableHead>
                  <TableHead className="w-0">
                    <span className="sr-only">{labels.actionHeader}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              {cats.map((cat) => {
                const name = totals.get(cat)?.label ?? labels.categories[cat];
                return (
                  <TableBody key={cat} className="border-b last:border-b-0">
                    <TableRow>
                      <TableHead scope="rowgroup" className="py-2 whitespace-normal">{name}</TableHead>
                      <TableCell className="max-sm:hidden">{share.has(cat) && <Progress value={share.get(cat)} aria-label={labels.share(name)} className="max-w-40" />}</TableCell>
                      <TableCell className="text-right font-medium">{formatCentsRound(totals.get(cat)?.monthly_cents ?? 0)}</TableCell>
                      <TableCell />
                    </TableRow>
                    {sortRows(items.filter((i) => i.category === cat), sort, { name: (c) => c.name, day: (c) => c.day_of_month, amount: monthly }).map((c) => (
                      <TableRow key={c.id} className={c.active ? undefined : "text-muted-foreground"}>
                        <TableRowHead className={cn("whitespace-normal", !c.active && "text-muted-foreground")}>
                          <p>{c.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {labels.frequencies[c.frequency]}
                            <span className="sm:hidden">, {labels.onDay(c.day_of_month)}</span>
                            {c.end_month && `, ${labels.until(formatMonthAxis(c.end_month))}`}
                            {!c.active && `, ${labels.paused}`}
                          </p>
                        </TableRowHead>
                        <TableCell className="max-sm:hidden">{c.day_of_month}</TableCell>
                        <TableCell className="text-right">{formatCentsRound(monthly(c))}</TableCell>
                        <TableCell className="py-0">
                          <Button variant="ghost" size="icon-sm" onClick={() => onEdit(c)} aria-label={labels.editCost(c.name)}>
                            <PencilSimple />
                          </Button>
                          <Button variant="ghost" size="icon-sm" onClick={() => onDelete(c)} aria-label={labels.deleteCost(c.name)}>
                            <Trash />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                );
              })}
            </Table>
          </div>
        )}

        {suggestions.length > 0 && (
          <Collapsible className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="group -ml-2.5">
                  <Lightbulb data-icon="inline-start" />
                  {labels.suggestionsToggle(suggestions.length)}
                  <CaretDown data-icon="inline-end" className="transition-transform group-data-[state=open]:rotate-180" />
                </Button>
              </CollapsibleTrigger>
              {onAddSuggestions && (
                <Button variant="outline" size="sm" onClick={() => setConfirmAll(true)}>
                  <Plus data-icon="inline-start" />
                  {labels.addAll(shownSuggestions.length)}
                </Button>
              )}
            </div>
            <CollapsibleContent className="flex flex-col gap-3">
              <p className="text-muted-foreground">{labels.suggestionsHint}</p>
              <ItemGroup>
                {shownSuggestions.map((s) => (
                  <Item key={s.supplier} role="listitem" variant="outline" size="sm">
                    <ItemContent>
                      <ItemTitle>{s.supplier}</ItemTitle>
                      <ItemDescription>
                        {s.category_label ?? labels.categories[s.category]}, {labels.seenMonths(s.months_seen)}
                      </ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <span className="tabular-nums">{labels.approxPerMonth(formatCentsRound(s.avg_monthly_cents))}</span>
                      <Button variant="outline" size="sm" onClick={() => onAddSuggestion(s)}>
                        <Plus data-icon="inline-start" />
                        {labels.add}
                      </Button>
                    </ItemActions>
                  </Item>
                ))}
              </ItemGroup>
              {suggestions.length > VISIBLE_SUGGESTIONS && (
                <Button variant="ghost" size="sm" className="self-center" onClick={() => setAllSuggestions((v) => !v)}>
                  {allSuggestions ? labels.showLess : labels.showMore(suggestions.length - VISIBLE_SUGGESTIONS)}
                </Button>
              )}
            </CollapsibleContent>
          </Collapsible>
        )}
      </CardContent>

      <AlertDialog open={confirmAll} onOpenChange={setConfirmAll}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{labels.confirmTitle(shownSuggestions.length)}</AlertDialogTitle>
            <AlertDialogDescription>{labels.confirmDesc}</AlertDialogDescription>
          </AlertDialogHeader>
          <Table className="tabular-nums">
            <TableBody>
              {shownSuggestions.map((s) => (
                <TableRow key={s.supplier}>
                  <TableCell className="whitespace-normal">
                    {s.supplier}
                    <p className="text-xs text-muted-foreground">{s.category_label ?? labels.categories[s.category]}</p>
                  </TableCell>
                  <TableCell className="text-right">{labels.perMonthAmount(formatCentsRound(s.avg_monthly_cents))}</TableCell>
                </TableRow>
              ))}
            </TableBody>
            <TableFooter>
              <TableRow>
                <TableCell colSpan={2} className="text-right">
                  {labels.confirmTotal(formatCentsRound(shownSuggestions.reduce((a, s) => a + s.avg_monthly_cents, 0)))}
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
          <p className="text-sm text-muted-foreground">{labels.confirmCogs}</p>
          <AlertDialogFooter>
            <AlertDialogCancel>{labels.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void onAddSuggestions?.(shownSuggestions)}>{labels.addAll(shownSuggestions.length)}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
