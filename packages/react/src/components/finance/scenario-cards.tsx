import { useId, type ReactNode } from "react";
import { formatNumber } from "../../lib/format";
import { cn } from "../../lib/utils";
import { Field, FieldContent, FieldDescription, FieldLabel, FieldTitle } from "../ui/field";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { scenarioGap } from "./forecast-view";
import { formatCentsRound, formatMonthAxis } from "./format";
import { PLAN_SCENARIOS, type PlanCompareRow, type PlanScenarioKey } from "./types";

export interface ScenarioCardsLabels {
  /** Nombre de cada escenario. */
  scenarios: Record<PlanScenarioKey, string>;
  /** «Escenarios a dic 27». */
  group: (month: string) => string;
  units: { discoveries: string; closes: string };
  /** «120 primeras reuniones al mes». */
  plan: (v: { scenario: string; n: string; unit: string }) => string;
  /** Lo que hace falta frente a la referencia: «Pide 180 primeras reuniones al mes, 100 en Tierra». */
  needMore: (v: { scenario: string; to: string; from: string; unit: string; ref: string }) => string;
  needLess: (v: { scenario: string; to: string; from: string; unit: string; ref: string }) => string;
  /** Bajo la cifra: «al año en dic 27». */
  perYearIn: (month: string) => string;
  /** «60 % del hito». */
  ofTarget: (pct: string) => string;
  customers: string;
  breakEven: string;
  costsMissing: string;
  alreadyBreakEven: string;
  notInHorizon: string;
  cashMin: string;
  /** Tras la caja mínima: «en mar 27». */
  inMonth: (month: string) => string;
}

export const DEFAULT_SCENARIO_CARDS_LABELS: ScenarioCardsLabels = {
  scenarios: { base: "Tierra", downside: "Infierno", upside: "Cielo" },
  group: (month) => `Escenarios a ${month}`,
  units: { discoveries: "primeras reuniones al mes", closes: "firmas al mes" },
  plan: ({ n, unit }) => `${n} ${unit}`,
  needMore: ({ to, from, unit, ref }) => `Pide ${to} ${unit}, ${from} en ${ref}`,
  needLess: ({ to, from, unit, ref }) => `Se queda en ${to} ${unit}, ${from} en ${ref}`,
  perYearIn: (month) => `al año en ${month}`,
  ofTarget: (pct) => `${pct} % del hito`,
  customers: "Centros",
  breakEven: "Cubre gastos",
  costsMissing: "Faltan costes",
  alreadyBreakEven: "Ya",
  notInHorizon: "No en el plan",
  cashMin: "Caja mínima",
  inMonth: (month) => `en ${month}`,
};

const int = (n: number) => formatNumber(Math.round(n));

const Row = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex justify-between gap-4">
    <dt className="shrink-0 whitespace-nowrap text-muted-foreground">{name}</dt>
    <dd className="text-right">{children}</dd>
  </div>
);

/**
 * Los tres escenarios a final del plan, para elegir uno: lo que se ingresaría al año y cuánto es del hito, los
 * centros, cuándo cubre gastos, la caja mínima y qué hace falta frente a Tierra, que es la referencia.
 */
export function ScenarioCards({
  compare,
  active,
  onSelect,
  className,
  labels: labelsProp,
}: {
  compare: Partial<Record<PlanScenarioKey, PlanCompareRow>>;
  active: PlanScenarioKey;
  onSelect: (s: PlanScenarioKey) => void;
  className?: string;
  labels?: Partial<ScenarioCardsLabels>;
}) {
  const labels: ScenarioCardsLabels = {
    ...DEFAULT_SCENARIO_CARDS_LABELS,
    ...labelsProp,
    scenarios: { ...DEFAULT_SCENARIO_CARDS_LABELS.scenarios, ...labelsProp?.scenarios },
    units: { ...DEFAULT_SCENARIO_CARDS_LABELS.units, ...labelsProp?.units },
  };
  const id = useId();
  const shown = PLAN_SCENARIOS.filter((s) => compare[s]);
  const sample = compare[shown[0]];

  const need = (s: PlanScenarioKey, c: PlanCompareRow): string | null => {
    const scenario = labels.scenarios[s];
    if (s === "base") {
      return c.discoveries_per_month !== null
        ? labels.plan({ scenario, n: int(c.discoveries_per_month), unit: labels.units.discoveries })
        : labels.plan({ scenario, n: int(c.closes_per_month), unit: labels.units.closes });
    }
    const [gap] = scenarioGap(compare, "base", s);
    if (!gap) return null;
    const text = gap.to >= gap.from ? labels.needMore : labels.needLess;
    return text({ scenario, to: int(gap.to), from: int(gap.from), unit: labels.units[gap.driver], ref: labels.scenarios.base });
  };

  const breakEven = (c: PlanCompareRow): ReactNode => {
    if (c.costs_missing)
      return (
        <a href="#costes-fijos" className="underline underline-offset-4">
          {labels.costsMissing}
        </a>
      );
    if (c.break_even_already) return labels.alreadyBreakEven;
    return c.break_even_month ? formatMonthAxis(c.break_even_month) : labels.notInHorizon;
  };

  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <h2 id={`${id}-title`} className="text-base font-medium">
        {labels.group(sample ? formatMonthAxis(sample.month) : "")}
      </h2>
      <RadioGroup value={active} onValueChange={(s) => onSelect(s as PlanScenarioKey)} aria-labelledby={`${id}-title`} className="gap-4 sm:grid-cols-3">
        {shown.map((s) => {
          const c = compare[s] as PlanCompareRow;
          const text = need(s, c);
          return (
            <FieldLabel key={s} htmlFor={`${id}-${s}`}>
              <Field orientation="horizontal">
                <FieldContent className="gap-3 tabular-nums">
                  <div>
                    <FieldTitle id={`${id}-${s}-name`}>{labels.scenarios[s]}</FieldTitle>
                    <p className="text-2xl font-semibold">{formatCentsRound(c.arr_dec_cents)}</p>
                    <FieldDescription>
                      {labels.perYearIn(formatMonthAxis(c.month))}
                      {c.arr_target_pct !== null && `, ${labels.ofTarget(int(c.arr_target_pct))}`}
                    </FieldDescription>
                  </div>
                  <dl className="flex flex-col gap-1">
                    {c.customers_dec !== null && <Row name={labels.customers}>{int(c.customers_dec)}</Row>}
                    <Row name={labels.breakEven}>{breakEven(c)}</Row>
                    <Row name={labels.cashMin}>
                      {formatCentsRound(c.cash_min_cents)} <span className="whitespace-nowrap text-muted-foreground">{labels.inMonth(formatMonthAxis(c.cash_min_month))}</span>
                    </Row>
                  </dl>
                  {text && <FieldDescription>{text}</FieldDescription>}
                </FieldContent>
                <RadioGroupItem value={s} id={`${id}-${s}`} aria-labelledby={`${id}-${s}-name`} />
              </Field>
            </FieldLabel>
          );
        })}
      </RadioGroup>
    </section>
  );
}
