import { useEffect, useId, useState, type ReactNode } from "react";
import { PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { formatNumber } from "../../lib/format";
import { cn } from "../../lib/utils";
import { InfoTip } from "../molecules/info-tip";
import { TableRowHead, flushTable } from "../molecules/table-card";
import { Button } from "../ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "../ui/field";
import { Input } from "../ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { CushionEditor, type CushionEditorLabels } from "./cushion-editor";
import { funnelFlow, funnelOrderError, histIsBlank, isOverride } from "./forecast-view";
import { groupThousands, retype } from "../../lib/retype";
import { centsToEurosText, currentMonth, monthChoices } from "./form-inputs";
import { capFirst, formatCentsRound, formatMonthAxis, parseEurosToCents } from "./format";
import { PLAN_SCENARIOS, type PlanHire, type PlanLevers, type PlanScenario, type PlanScenarioKey } from "./types";

export interface ForecastDriversLabels {
  scenarios: Record<PlanScenarioKey, string>;
  /** Nombre del selector de escenario para lectores de pantalla. */
  scenario: string;
  title: string;
  /** Bajo el título: qué quiere decir la negrita. */
  hint: string;
  /** Nombre de la «i» con el origen de cada valor (`historyNotes`). */
  methodology: string;
  driver: string;
  hist: string;
  histInfo: (months: number) => string;
  funnelInfoLabel: string;
  funnelInfo: string;
  groups: { funnel: string; retention: string; costs: string };
  /** Nombre de cada hipótesis (y de las filas calculadas `closes_per_month`, `new_mrr_per_month`, `fixed_costs`). */
  drivers: {
    discoveries_per_month: string;
    demo_rate: string;
    proposal_rate: string;
    close_rate: string;
    centers_per_close: string;
    cents_per_center_month: string;
    churn_pct: string;
    services_cents_per_month: string;
    usage_cents_per_month: string;
    cost_to_serve_pct: string;
    dso_days: string;
    closes_per_month: string;
    new_mrr_per_month: string;
    fixed_costs: string;
  };
  loadFixed: string;
  edit: (name: string) => string;
  flowNote: (v: { demos: string; proposals: string }) => string;
  order: { proposal_gt_demo: string; close_gt_proposal: string };
  cushion: string;
  hires: {
    title: string;
    add: string;
    empty: string;
    role: (n: number) => string;
    rolePlaceholder: string;
    cost: string;
    from: string;
    remove: string;
    roleHeader: string;
    costHeader: string;
    fromHeader: string;
  };
  save: (scenario: string) => string;
  saving: string;
  reset: string;
  cushionEditor: Partial<CushionEditorLabels>;
}

export const DEFAULT_FORECAST_DRIVERS_LABELS: ForecastDriversLabels = {
  scenarios: { base: "Tierra", downside: "Infierno", upside: "Cielo" },
  scenario: "Escenario",
  title: "Hipótesis",
  hint: "En negrita, lo que no coincide con el histórico o con lo guardado.",
  methodology: "De dónde sale cada valor",
  driver: "Concepto",
  hist: "Histórico",
  histInfo: (months) => `Media de los últimos ${months} meses`,
  funnelInfoLabel: "Cómo se leen las ventas",
  funnelInfo: "Los porcentajes son sobre las primeras reuniones: de cada 100, 21 llegan a demo, 15 a propuesta y 10 firman.",
  groups: { funnel: "Ventas", retention: "Clientes y servicios", costs: "Costes" },
  drivers: {
    discoveries_per_month: "Primeras reuniones al mes",
    demo_rate: "Llegan a demo",
    proposal_rate: "Llegan a propuesta",
    close_rate: "Firman",
    centers_per_close: "Centros por firma",
    cents_per_center_month: "Precio por centro al mes",
    churn_pct: "Bajas al mes",
    services_cents_per_month: "Servicios al mes",
    usage_cents_per_month: "Consumo al mes",
    cost_to_serve_pct: "Coste de servir, sobre ingresos",
    dso_days: "Días de cobro",
    closes_per_month: "Firmas al mes",
    new_mrr_per_month: "Ingreso mensual nuevo",
    fixed_costs: "Costes fijos al mes",
  },
  loadFixed: "Faltan por cargar",
  edit: (name) => `Editar ${name.toLocaleLowerCase()}`,
  flowNote: ({ demos, proposals }) => `Con ${demos} demos y ${proposals} propuestas`,
  order: {
    proposal_gt_demo: "Las propuestas no pueden ser más que las demos: las dos se cuentan sobre las primeras reuniones.",
    close_gt_proposal: "Las firmas no pueden ser más que las propuestas: las dos se cuentan sobre las primeras reuniones.",
  },
  cushion: "Colchón mínimo",
  hires: {
    title: "Contrataciones",
    add: "Añadir",
    empty: "Sin contrataciones previstas.",
    role: (n) => `Puesto ${n}`,
    rolePlaceholder: "Puesto",
    cost: "Coste mensual",
    from: "Mes de alta",
    remove: "Quitar contratación",
    roleHeader: "Puesto",
    costHeader: "Coste al mes",
    fromHeader: "Desde",
  },
  save: (scenario) => `Guardar ${scenario}`,
  saving: "Guardando…",
  reset: "Descartar cambios",
  cushionEditor: {},
};

type NumKey = Exclude<keyof PlanLevers, "hires">;
/** int: entero; num: hasta 2 decimales; eur: céntimos; pct: % tal cual (churn); rate: fracción 0–1 que se edita como % con un decimal. */
type Kind = "int" | "num" | "eur" | "pct" | "rate";
type Driver = { key: NumKey; kind: Kind; max: number };

const FUNNEL_TOP: Driver[] = [
  { key: "discoveries_per_month", kind: "num", max: 1_000_000 },
  { key: "demo_rate", kind: "rate", max: 100 },
  { key: "proposal_rate", kind: "rate", max: 100 },
  { key: "close_rate", kind: "rate", max: 100 },
];
const FUNNEL_VALUE: Driver[] = [
  { key: "centers_per_close", kind: "num", max: 1000 },
  { key: "cents_per_center_month", kind: "eur", max: 10_000_000 },
];
const RETENTION: Driver[] = [
  { key: "churn_pct", kind: "pct", max: 100 },
  { key: "services_cents_per_month", kind: "eur", max: 100_000_000 },
  { key: "usage_cents_per_month", kind: "eur", max: 100_000_000 },
];
const COST_TO_SERVE: Driver = { key: "cost_to_serve_pct", kind: "pct", max: 100 };
const DSO: Driver = { key: "dso_days", kind: "int", max: 365 };

const comma = (n: number) => groupThousands(String(n).replace(".", ","));
/** Fracción → % con un decimal como mucho: 0.21 → «21», 0.215 → «21,5». */
const rateText = (v: number) => comma(Math.round(v * 1000) / 10);

function toText(kind: Kind, v: number | null | undefined): string {
  if (v === null || v === undefined) return "";
  if (kind === "eur") return centsToEurosText(v);
  if (kind === "rate") return rateText(v);
  return comma(v);
}

function parse(kind: Kind, text: string, max: number): number | null {
  const typed = text.replace(/[\s€%]/g, "");
  // «1.200» son mil doscientos; «2.5», dos y medio.
  const raw = /^\d{1,3}(\.\d{3})+(,\d*)?$/.test(typed) ? typed.replace(/\./g, "") : typed.replace(".", ",");
  if (kind === "eur") {
    if (/^0+(,0*)?$/.test(raw)) return 0;
    const r = parseEurosToCents(raw, max);
    return r.error ? null : r.cents;
  }
  const re = { int: /^\d{1,6}$/, num: /^\d{1,7}(,\d{1,2})?$/, pct: /^\d{1,3}(,\d{1,2})?$/, rate: /^\d{1,3}(,\d)?$/ }[kind];
  if (!re.test(raw)) return null;
  const n = Number(raw.replace(",", "."));
  if (n < 0 || n > max) return null;
  return kind === "rate" ? Math.round(n * 10) / 1000 : n;
}

function histText(kind: Kind, v: unknown): string {
  if (typeof v !== "number" || histIsBlank(kind, v)) return "–";
  if (kind === "eur") return formatCentsRound(v);
  if (kind === "rate") return formatNumber(v, { style: "percent" });
  if (kind === "pct") return formatNumber(v / 100, { style: "percent", maximumFractionDigits: 2 });
  return formatNumber(v);
}

/** Campo numérico que solo avisa con valores válidos; en negrita si se aparta del histórico o de lo guardado. */
function NumberInput({
  id,
  label,
  kind,
  max,
  value,
  onChange,
  changed,
}: {
  id: string;
  label: string;
  kind: Kind;
  max: number;
  value: number | null | undefined;
  onChange: (v: number) => void;
  changed?: boolean;
}) {
  const [text, setText] = useState(toText(kind, value));
  const [bad, setBad] = useState(false);
  useEffect(() => {
    setText((cur) => (parse(kind, cur, max) === value ? cur : toText(kind, value)));
    setBad(false);
  }, [value, kind, max]);
  const unit = kind === "eur" ? "€" : kind === "pct" || kind === "rate" ? "%" : "";
  return (
    <InputGroup>
      <InputGroupInput
        id={id}
        aria-label={label}
        aria-invalid={bad || undefined}
        inputMode="decimal"
        data-override={changed || undefined}
        className={cn("text-right tabular-nums", changed && "font-medium")}
        value={text}
        onChange={(e) => {
          const typed = retype(text, e.target, ".,");
          setText(typed);
          const v = parse(kind, typed, max);
          setBad(v === null);
          if (v !== null) onChange(v);
        }}
        onBlur={() => !bad && setText(toText(kind, value))}
      />
      {unit && <InputGroupAddon align="inline-end">{unit}</InputGroupAddon>}
    </InputGroup>
  );
}

function HireRow({ hire, index, onChange, onRemove, labels }: { hire: PlanHire; index: number; onChange: (h: PlanHire) => void; onRemove: () => void; labels: ForecastDriversLabels["hires"] }) {
  const id = useId();
  const months = monthChoices([hire.start_month]).filter((m) => m >= currentMonth() || m === hire.start_month);
  const first = index === 0;
  return (
    // Si no cabe todo en una línea, el coste y el mes bajan a la suya.
    <div className={cn("grid grid-cols-[1fr_auto_auto] items-end gap-x-2 @md/field-group:grid-cols-[3fr_2fr_auto_auto]", first ? "gap-y-4" : "gap-y-2")}>
      <Field className="@max-md/field-group:col-span-2">
        {first && <FieldLabel htmlFor={`${id}-role`}>{labels.roleHeader}</FieldLabel>}
        <Input id={`${id}-role`} aria-label={labels.role(index + 1)} placeholder={labels.rolePlaceholder} value={hire.role} onChange={(e) => onChange({ ...hire, role: e.target.value })} />
      </Field>
      <Field className="@max-md/field-group:row-start-2">
        {first && <FieldLabel htmlFor={`${id}-cost`}>{labels.costHeader}</FieldLabel>}
        <NumberInput id={`${id}-cost`} label={labels.cost} kind="eur" max={100_000_000} value={hire.monthly_cents} onChange={(v) => onChange({ ...hire, monthly_cents: v })} />
      </Field>
      <Field className="@max-md/field-group:col-span-2 @max-md/field-group:row-start-2">
        {first && <FieldLabel htmlFor={`${id}-from`}>{labels.fromHeader}</FieldLabel>}
        <Select value={hire.start_month} onValueChange={(v) => onChange({ ...hire, start_month: v })}>
          <SelectTrigger id={`${id}-from`} aria-label={labels.from}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {months.map((m) => (
                <SelectItem key={m} value={m}>
                  {capFirst(formatMonthAxis(m))}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </Field>
      <Button variant="ghost" size="icon" onClick={onRemove} aria-label={labels.remove}>
        <Trash />
      </Button>
    </div>
  );
}

/** Nombre de un grupo de hipótesis, a lo ancho de la tabla. */
const GroupRow = ({ children }: { children: ReactNode }) => (
  <TableRow className="hover:bg-transparent">
    <TableHead scope="colgroup" colSpan={3}>
      <span className="flex items-center gap-1">{children}</span>
    </TableHead>
  </TableRow>
);

/** Una hipótesis: su nombre, el valor (que se edita o se calcula) y el histórico al lado. */
const DriverRow = ({ name, note, value, hist }: { name: ReactNode; note?: string; value: ReactNode; hist?: ReactNode }) => (
  <TableRow>
    <TableRowHead className="px-2 py-1.5 whitespace-normal">
      {name}
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </TableRowHead>
    <TableCell className="w-32 min-w-30 px-2 py-1.5 text-right">{value}</TableCell>
    <TableCell className="px-2 py-1.5 text-right text-muted-foreground">{hist}</TableCell>
  </TableRow>
);

/**
 * Hipótesis de cada escenario del plan en tres grupos (ventas, clientes y costes), cada una con su media de los
 * últimos meses al lado, y las contrataciones previstas. La página guarda el estado, simula y persiste.
 */
export function ForecastDrivers({
  scenario,
  onScenario,
  levers,
  saved,
  onChange,
  history,
  historyNotes,
  monthsUsed,
  dirty,
  saving,
  onSave,
  onReset,
  cushionCents,
  onCushionSave,
  fixedCostsMonthlyCents,
  fixedCostsMissing,
  onFixedCosts,
  labels: labelsProp,
}: {
  scenario: PlanScenarioKey;
  onScenario: (s: PlanScenarioKey) => void;
  levers: PlanLevers;
  /** Escenario tal como está guardado, para marcar lo que se ha cambiado. */
  saved?: PlanLevers;
  onChange: (l: PlanLevers) => void;
  history?: Partial<PlanScenario> | null;
  historyNotes?: string[];
  monthsUsed?: number | null;
  dirty: boolean;
  saving?: boolean;
  onSave: () => void;
  onReset: () => void;
  cushionCents: number;
  onCushionSave: (cents: number) => Promise<unknown> | void;
  fixedCostsMonthlyCents: number;
  /** Sin costes fijos cargados: la previsión usa el gasto medio del histórico. */
  fixedCostsMissing?: boolean;
  /** Lleva al editor de costes fijos. */
  onFixedCosts?: () => void;
  labels?: Partial<ForecastDriversLabels>;
}) {
  const labels: ForecastDriversLabels = {
    ...DEFAULT_FORECAST_DRIVERS_LABELS,
    ...labelsProp,
    scenarios: { ...DEFAULT_FORECAST_DRIVERS_LABELS.scenarios, ...labelsProp?.scenarios },
    groups: { ...DEFAULT_FORECAST_DRIVERS_LABELS.groups, ...labelsProp?.groups },
    drivers: { ...DEFAULT_FORECAST_DRIVERS_LABELS.drivers, ...labelsProp?.drivers },
    order: { ...DEFAULT_FORECAST_DRIVERS_LABELS.order, ...labelsProp?.order },
    hires: { ...DEFAULT_FORECAST_DRIVERS_LABELS.hires, ...labelsProp?.hires },
  };
  const hires = levers.hires ?? [];
  const set = (k: NumKey, v: number) => onChange({ ...levers, [k]: v });
  const flow = funnelFlow(levers);
  const order = funnelOrderError(levers);
  const scenarioName = labels.scenarios[scenario];

  const row = (d: Driver) => {
    const label = labels.drivers[d.key as keyof ForecastDriversLabels["drivers"]];
    const value = levers[d.key] as number | null | undefined;
    const hist = history?.[d.key] as number | null | undefined;
    return (
      <DriverRow
        key={d.key}
        name={<label htmlFor={`driver-${d.key}`}>{label}</label>}
        value={
          <NumberInput
            id={`driver-${d.key}`}
            label={label}
            kind={d.kind}
            max={d.max}
            value={value}
            onChange={(v) => set(d.key, v)}
            changed={isOverride(value, hist, saved?.[d.key] as number | null | undefined)}
          />
        }
        hist={histText(d.kind, hist)}
      />
    );
  };

  const closes = flow ? flow.closes : levers.new_customers_per_month;
  const newMrr = flow ? flow.newMrrCents : Math.round(levers.new_customers_per_month * levers.arpa_new_cents);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-1">
          {labels.title}
          {historyNotes && historyNotes.length > 0 && (
            <InfoTip label={labels.methodology}>
              <ul className="flex list-disc flex-col gap-0.5 pl-4">
                {historyNotes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            </InfoTip>
          )}
        </CardTitle>
        <CardDescription>{labels.hint}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <ToggleGroup type="single" variant="outline" value={scenario} onValueChange={(v) => v && onScenario(v as PlanScenarioKey)} className="w-full" aria-label={labels.scenario}>
          {PLAN_SCENARIOS.map((s) => (
            <ToggleGroupItem key={s} value={s} className="flex-1">
              {labels.scenarios[s]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <Table className={cn("tabular-nums", flushTable)}>
          <TableCaption className="sr-only">{labels.title}</TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead>{labels.driver}</TableHead>
              <TableHead className="text-right">{scenarioName}</TableHead>
              <TableHead className="text-right" title={labels.histInfo(monthsUsed ?? 6)}>
                {labels.hist}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <GroupRow>
              {labels.groups.funnel}
              <InfoTip label={labels.funnelInfoLabel}>{labels.funnelInfo}</InfoTip>
            </GroupRow>
            {FUNNEL_TOP.map(row)}
            <DriverRow
              name={labels.drivers.closes_per_month}
              note={flow ? labels.flowNote({ demos: formatNumber(flow.demos), proposals: formatNumber(flow.proposals) }) : undefined}
              value={formatNumber(closes)}
              hist={histText("num", history?.closes_per_month)}
            />
            {FUNNEL_VALUE.map(row)}
            <DriverRow name={labels.drivers.new_mrr_per_month} value={formatCentsRound(newMrr)} hist={histText("eur", history?.new_mrr_cents_per_month)} />
            {order && (
              <TableRow>
                <TableCell colSpan={3} className="whitespace-normal">
                  <FieldError>{labels.order[order]}</FieldError>
                </TableCell>
              </TableRow>
            )}

            <GroupRow>{labels.groups.retention}</GroupRow>
            {RETENTION.map(row)}

            <GroupRow>{labels.groups.costs}</GroupRow>
            {row(COST_TO_SERVE)}
            <DriverRow
              name={labels.drivers.fixed_costs}
              note={fixedCostsMissing ? labels.loadFixed : undefined}
              value={formatCentsRound(fixedCostsMonthlyCents)}
              hist={
                <Button variant="ghost" size="icon-sm" onClick={onFixedCosts} aria-label={labels.edit(labels.drivers.fixed_costs)}>
                  <PencilSimple />
                </Button>
              }
            />
            {row(DSO)}
            <DriverRow
              name={labels.cushion}
              value={formatCentsRound(cushionCents)}
              hist={
                <CushionEditor cushionCents={cushionCents} onSave={onCushionSave} labels={labels.cushionEditor}>
                  <Button variant="ghost" size="icon-sm" aria-label={labels.edit(labels.cushion)}>
                    <PencilSimple />
                  </Button>
                </CushionEditor>
              }
            />
          </TableBody>
        </Table>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">{labels.hires.title}</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onChange({ ...levers, hires: [...hires, { role: "", monthly_cents: 250000, start_month: currentMonth() }] })}
            >
              <Plus data-icon="inline-start" />
              {labels.hires.add}
            </Button>
          </div>
          {hires.length === 0 ? (
            <p className="text-muted-foreground">{labels.hires.empty}</p>
          ) : (
            <FieldGroup className="gap-4">
              {hires.map((h, i) => (
                <HireRow
                  key={i}
                  index={i}
                  hire={h}
                  onChange={(nh) => onChange({ ...levers, hires: hires.map((x, j) => (j === i ? nh : x)) })}
                  onRemove={() => onChange({ ...levers, hires: hires.filter((_, j) => j !== i) })}
                  labels={labels.hires}
                />
              ))}
            </FieldGroup>
          )}
        </section>
      </CardContent>
      <CardFooter className="flex-wrap gap-2">
        <Button onClick={onSave} disabled={!dirty || saving || Boolean(order)}>
          {saving ? labels.saving : labels.save(scenarioName)}
        </Button>
        {dirty && (
          <Button variant="outline" onClick={onReset}>
            {labels.reset}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
