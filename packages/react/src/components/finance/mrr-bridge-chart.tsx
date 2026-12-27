import { DataTable } from "../charts/data-table";
import { ChartBox } from "../charts/echart";
import { tooltipContent } from "../charts/tooltip";
import { bridgeSteps, DEFAULT_BRIDGE_STEP_LABELS, type BridgeStep, type BridgeStepKey } from "./chart-data";
import { capFirst, formatCentsRound, formatCentsSigned, formatMonthName } from "./format";
import type { MrrMovementMonth } from "./types";
import { FINANCE_COLORS } from "./ui";

export interface MrrBridgeChartLabels {
  steps: Record<BridgeStepKey, string>;
  /** Qué es «Sin facturar / atrasadas», en su globo. */
  timingInfo: string;
  /** Qué es «En pausa», en su globo. */
  pausedInfo: string;
  /** Para el lector de pantalla: «Puente del MRR de Octubre: de 25.700 € a 27.000 €». */
  aria: (v: { month: string; start: string; end: string }) => string;
}

export const DEFAULT_MRR_BRIDGE_CHART_LABELS: MrrBridgeChartLabels = {
  steps: DEFAULT_BRIDGE_STEP_LABELS,
  timingInfo: "Cuotas facturadas tarde o aún sin facturar, y clientes vistos por primera vez antes del primer mes completo. No son altas ni bajas.",
  pausedInfo: "Cuentas que entran en pausa (restan su cuota) o la terminan (la vuelven a sumar). No son bajas.",
  aria: ({ month, start, end }) => `Puente del MRR de ${month}: de ${start} a ${end}`,
};

/** Lo que no es alta ni baja va más claro. */
const colorOf = ({ key, kind }: BridgeStep) => {
  if (kind === "total") return FINANCE_COLORS.net;
  const aside = key === "timing" || key === "paused";
  return kind === "up" ? (aside ? FINANCE_COLORS.in3 : FINANCE_COLORS.in) : aside ? FINANCE_COLORS.out3 : FINANCE_COLORS.out;
};
const amountOf = ({ kind, cents }: BridgeStep) => (kind === "total" ? formatCentsRound(cents) : formatCentsSigned(cents));

export interface MrrBridgeChartProps {
  row: MrrMovementMonth;
  labels?: Partial<Omit<MrrBridgeChartLabels, "steps">> & { steps?: Partial<MrrBridgeChartLabels["steps"]> };
}

/** Cómo se pasa del MRR con el que empieza el mes al de cierre: lo que suma y lo que resta, con su importe. */
export function MrrBridgeChart({ row, labels: labelsProp }: MrrBridgeChartProps) {
  const labels = { ...DEFAULT_MRR_BRIDGE_CHART_LABELS, ...labelsProp };
  const steps = bridgeSteps(row, labels.steps);
  const label = labels.aria({ month: capFirst(formatMonthName(row.month)), start: formatCentsRound(steps[0].cents), end: formatCentsRound(steps[steps.length - 1].cents) });
  const note: Partial<Record<BridgeStepKey, string>> = { timing: labels.timingInfo, paused: labels.pausedInfo };
  return (
    <ChartBox
      label={label}
      height={steps.length * 36}
      count={steps.length}
      axis={() => "y"}
      option={(width) => ({
        grid: { top: 0, bottom: 0, right: Math.max(...steps.map((s) => amountOf(s).length)) * 7 + 8 },
        xAxis: { type: "value", show: false },
        yAxis: { type: "category", inverse: true, data: steps.map((s) => s.label), axisLabel: { color: "var(--foreground)", interval: 0, width: width * 0.4, overflow: "break", lineHeight: 14 } },
        tooltip: {
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: (params) => {
            const step = steps[[params].flat()[0].dataIndex];
            return tooltipContent({ rows: [{ label: step.label, value: amountOf(step), color: colorOf(step) }], note: note[step.key] });
          },
        },
        series: [
          // Lo que falta hasta donde empieza cada barra: no se ve.
          { type: "bar", stack: "bridge", silent: true, itemStyle: { color: "transparent" }, data: steps.map((s) => s.base) },
          {
            type: "bar",
            stack: "bridge",
            label: { show: true, position: "right", color: "var(--foreground)", formatter: ({ dataIndex }) => amountOf(steps[dataIndex]) },
            data: steps.map((s) => ({ value: s.value, itemStyle: { color: colorOf(s), borderRadius: s.kind === "down" ? [4, 0, 0, 4] : [0, 4, 4, 0] } })),
          },
        ],
      })}
    >
      <DataTable label={label} columns={["MRR"]} rows={steps.map((s) => ({ name: s.label, cells: [amountOf(s)] }))} />
    </ChartBox>
  );
}
