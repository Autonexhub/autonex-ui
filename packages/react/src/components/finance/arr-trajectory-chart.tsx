import { SeriesChart } from "../charts/series-chart";
import { arrTrajectoryRows } from "./forecast-view";
import { capFirst, formatCentsCompact, formatCentsRound, formatMonthAxis, formatMonthLong } from "./format";
import { PLAN_SCENARIOS, type ActualArrPoint, type PlanMilestone, type PlanScenarioKey, type PlanSimulation } from "./types";
import { FINANCE_COLORS, SCENARIO_COLORS } from "./ui";

export interface ArrTrajectoryChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string;
  scenarios: Record<PlanScenarioKey, string>;
  actual: string;
  /** Sobre el punto de cada hito. */
  milestone: (amount: string) => string;
  /** En el globo de su mes. */
  milestoneNote: (amount: string) => string;
  today: string;
}

export const DEFAULT_ARR_TRAJECTORY_CHART_LABELS: ArrTrajectoryChartLabels = {
  chart: "Trayectoria del ARR",
  scenarios: { base: "Tierra", downside: "Infierno", upside: "Cielo" },
  actual: "Real",
  milestone: (amount) => `Hito ${amount}`,
  milestoneNote: (amount) => `Hito del plan (Cielo): ${amount}`,
  today: "Hoy",
};

export interface ArrTrajectoryChartProps {
  actualArr: ActualArrPoint[];
  simulation: PlanSimulation;
  milestones: PlanMilestone[];
  height?: number;
  labels?: Partial<ArrTrajectoryChartLabels>;
}

/** El ARR hasta el último mes cerrado y a dónde llega con cada escenario. Los hitos del plan van sobre la línea de Cielo. */
export function ArrTrajectoryChart({ actualArr, simulation, milestones, height = 320, labels: labelsProp }: ArrTrajectoryChartProps) {
  const labels = { ...DEFAULT_ARR_TRAJECTORY_CHART_LABELS, ...labelsProp };
  const rows = arrTrajectoryRows(actualArr, simulation);
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  // De Cielo a Infierno, como quedan en el dibujo.
  const scenarios = [...PLAN_SCENARIOS].reverse().filter((s) => rows.some((r) => r[s] !== null && r.actual === null));
  const last = rows[rows.length - 1];
  const lastActual = rows.filter((r) => r.actual !== null).pop();

  return (
    <SeriesChart
      type="area"
      label={labels.chart}
      data={rows}
      index="month"
      height={height}
      formatIndex={(month) => capFirst(formatMonthAxis(month))}
      formatValue={formatCentsRound}
      formatAxis={formatCentsCompact}
      series={[
        { key: "actual", label: labels.actual, color: FINANCE_COLORS.net },
        ...scenarios.map((s) => ({ key: s, label: labels.scenarios[s], color: SCENARIO_COLORS[s], dashed: true })),
      ]}
      endText={Object.fromEntries(scenarios.map((s) => [s, `${labels.scenarios[s]} ${formatCentsCompact(last[s] ?? 0)}`]))}
      marker={lastActual && { index: lastActual.month, label: labels.today }}
      points={milestones.map((m) => ({
        index: m.month,
        value: byMonth.get(m.month)?.upside ?? m.arr_cents,
        label: labels.milestone(formatCentsCompact(m.arr_cents)),
        color: SCENARIO_COLORS.upside,
      }))}
      tooltip={(r) => {
        const milestone = milestones.find((m) => m.month === r.month);
        return {
          title: capFirst(formatMonthLong(r.month)),
          rows:
            r.actual !== null
              ? [{ label: labels.actual, value: formatCentsRound(r.actual), color: FINANCE_COLORS.net }]
              : scenarios.flatMap((s) => (r[s] === null ? [] : [{ label: labels.scenarios[s], value: formatCentsRound(r[s]), color: SCENARIO_COLORS[s], dashed: true }])),
          note: milestone && labels.milestoneNote(formatCentsRound(milestone.arr_cents)),
        };
      }}
    />
  );
}
