import { useState } from "react";
import { SeriesChart } from "../charts/series-chart";
import { cashTodayMonth, type CashMonthRow } from "./finance-data";
import { capFirst, formatCentsCompact, formatCentsRound, formatMonthAxis, formatMonthLong } from "./format";
import { PLAN_SCENARIOS, type PlanScenarioKey } from "./types";
import { FINANCE_COLORS, SCENARIO_COLORS } from "./ui";

export interface CashOverviewChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string;
  scenarios: Record<PlanScenarioKey, string>;
  cashActual: string;
  /** Nombre de la previsión cuando solo hay un escenario. */
  cashForecast: string;
  cashCushion: (amount: string) => string;
  /** Nombre del colchón en el globo. */
  cushion: string;
  today: string;
}

export const DEFAULT_CASH_OVERVIEW_CHART_LABELS: CashOverviewChartLabels = {
  chart: "Caja real y prevista",
  scenarios: { base: "Tierra", downside: "Infierno", upside: "Cielo" },
  cashActual: "Real",
  cashForecast: "Previsión (escenario Tierra)",
  cashCushion: (amount) => `Colchón ${amount}`,
  cushion: "Colchón mínimo",
  today: "Hoy",
};

/** Dónde se recuerdan los escenarios encendidos, en este navegador. */
export const CASH_SCENARIOS_STORAGE_KEY = "finance.cashScenarios";
const KEY_OF = { downside: "forecast_downside", base: "forecast_base", upside: "forecast_upside" } as const satisfies Record<PlanScenarioKey, keyof CashMonthRow>;

/** Los que se apagaron la última vez. Sin almacenamiento (modo privado), ninguno. */
function readHidden(storageKey: string | null): string[] {
  try {
    const visible = JSON.parse((storageKey && localStorage.getItem(storageKey)) || "null");
    if (Array.isArray(visible)) return PLAN_SCENARIOS.filter((s) => !visible.includes(s)).map((s) => KEY_OF[s]);
  } catch {}
  return [];
}

export interface CashOverviewChartProps {
  series: CashMonthRow[];
  cushionCents: number;
  /** La fecha de hoy: señala el mes en curso. */
  asOf?: string;
  height?: number;
  /** `null` para no recordar los escenarios encendidos. */
  storageKey?: string | null;
  labels?: Partial<CashOverviewChartLabels>;
}

/**
 * Cuánto dinero ha habido y cuánto habrá según cada escenario del plan. Los escenarios se encienden y apagan en la
 * leyenda, y la elección se recuerda.
 */
export function CashOverviewChart({ series, cushionCents, asOf, height = 240, storageKey = CASH_SCENARIOS_STORAGE_KEY, labels: labelsProp }: CashOverviewChartProps) {
  const labels = { ...DEFAULT_CASH_OVERVIEW_CHART_LABELS, ...labelsProp };
  const [hidden, setHidden] = useState(() => readHidden(storageKey));
  // De Cielo a Infierno, como quedan en el dibujo. La API antigua solo manda Tierra.
  const scenarios = [...PLAN_SCENARIOS].reverse().filter((s) => series.some((r) => r[KEY_OF[s]] !== null && r.actual_cents === null));
  const nameOf = (s: PlanScenarioKey) => (scenarios.length > 1 ? labels.scenarios[s] : labels.cashForecast);
  const last = series[series.length - 1];
  const today = asOf && cashTodayMonth(series, asOf);

  const change = (next: string[]) => {
    setHidden(next);
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(PLAN_SCENARIOS.filter((s) => !next.includes(KEY_OF[s]))));
    } catch {}
  };

  return (
    <SeriesChart
      type="area"
      label={labels.chart}
      data={series}
      index="month"
      height={height}
      formatIndex={(month) => capFirst(formatMonthAxis(month))}
      formatValue={formatCentsRound}
      formatAxis={formatCentsCompact}
      series={[
        { key: "actual_cents", label: labels.cashActual, color: FINANCE_COLORS.net },
        ...scenarios.map((s) => ({ key: KEY_OF[s], label: nameOf(s), color: SCENARIO_COLORS[s], dashed: true })),
      ]}
      endText={Object.fromEntries(scenarios.map((s) => [KEY_OF[s], `${labels.scenarios[s]} ${formatCentsCompact(last[KEY_OF[s]] ?? 0)}`]))}
      target={{ value: cushionCents, label: labels.cashCushion(formatCentsRound(cushionCents)) }}
      marker={today ? { index: today, label: labels.today } : undefined}
      hidden={hidden}
      onHiddenChange={change}
      tooltip={(r) => ({
        title: capFirst(formatMonthLong(r.month)),
        rows: [
          ...(r.actual_cents !== null
            ? [{ label: labels.cashActual, value: formatCentsRound(r.actual_cents), color: FINANCE_COLORS.net }]
            : scenarios.flatMap((s) => {
                const value = r[KEY_OF[s]];
                return value === null || hidden.includes(KEY_OF[s]) ? [] : [{ label: nameOf(s), value: formatCentsRound(value), color: SCENARIO_COLORS[s], dashed: true }];
              })),
          { label: labels.cushion, value: formatCentsRound(cushionCents), color: "var(--muted-foreground)", dashed: true },
        ],
      })}
    />
  );
}
