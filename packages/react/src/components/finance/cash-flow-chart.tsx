import { SeriesChart } from "../charts/series-chart";
import type { ChartTooltip } from "../charts/tooltip";
import { cashChartRows, TODAY_KEY, type CashChartRow } from "./cash-chart";
import { formatCentsCompact, formatCentsRound, formatCentsSigned, formatPeriodAxis } from "./format";
import { cushionMargin } from "./receivables";
import type { FinanceTreasury } from "./types";
import { FINANCE_COLORS } from "./ui";

export interface CashFlowChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string;
  /** Nombre del primer punto, el de hoy, en el eje. */
  today: string;
  /** Título del globo de hoy. */
  cashToday: string;
  in: string;
  out: string;
  inPending: string;
  inForecast: string;
  closing: string;
  balance: string;
  balanceForecast: string;
  margin: string;
  clickPeriod: string;
  cushionLabel: (amount: string) => string;
  low: (amount: string) => string;
  breach: string;
}

export const DEFAULT_CASH_FLOW_CHART_LABELS: CashFlowChartLabels = {
  chart: "Cobros, pagos y saldo",
  today: "Hoy",
  cashToday: "Caja hoy",
  in: "Cobros",
  out: "Pagos",
  inPending: "Cobros pendientes",
  inForecast: "Cobros previstos",
  closing: "Saldo final",
  balance: "Saldo",
  balanceForecast: "Saldo previsto",
  margin: "Margen sobre el colchón",
  clickPeriod: "Clic para ver el detalle",
  cushionLabel: (amount) => `Colchón ${amount}`,
  low: (amount) => `Mínimo ${amount}`,
  breach: "Bajo el colchón",
};

export interface CashFlowChartProps {
  data: Pick<FinanceTreasury, "periods" | "cushion_cents" | "breach" | "horizon"> & { as_of?: string; opening_cents?: number };
  height?: number;
  selected?: string | null;
  onPeriodClick?: (start: string) => void;
  /** Periodo con el saldo más bajo de todo el horizonte: se señala si está a la vista. */
  lowStart?: string;
  labels?: Partial<CashFlowChartLabels>;
}

/**
 * Qué entra, qué sale y cuánto queda en cada periodo. El saldo va en línea continua hasta el periodo en curso y en
 * discontinua desde ahí; los periodos cerrados, más claros. Señala el saldo más bajo o, si lo hay, dónde baja del colchón.
 */
export function CashFlowChart({ data, height = 300, selected, onPeriodClick, lowStart, labels: labelsProp }: CashFlowChartProps) {
  const labels = { ...DEFAULT_CASH_FLOW_CHART_LABELS, ...labelsProp };
  const rows = cashChartRows(data, labels.today);
  const byStart = new Map(rows.map((r) => [r.start, r]));
  // Un periodo elegido en otra vista (un mes, antes de pasar a semanas) no apaga nada.
  const chosen = selected && byStart.has(selected) ? selected : null;

  const breach = data.breach ? byStart.get(data.breach.period_start) : undefined;
  const low = byStart.get(lowStart ?? cushionMargin(data.periods, data.cushion_cents)?.month ?? "");
  const top = Math.max(0, ...rows.flatMap((r) => [r.closing_cents, r.collections, r.out_abs]));
  const bottom = Math.min(0, ...rows.map((r) => r.closing_cents));
  const point = breach
    ? { index: breach.start, value: breach.closing_cents, label: labels.breach, color: "var(--destructive)" }
    : low && { index: low.start, value: low.closing_cents, label: labels.low(formatCentsRound(low.closing_cents)) };

  const tooltip = (r: CashChartRow): ChartTooltip => {
    const margin = { label: labels.margin, value: formatCentsSigned(r.closing_cents - data.cushion_cents) };
    const closing = { label: labels.closing, value: formatCentsRound(r.closing_cents), color: FINANCE_COLORS.net, dashed: r.closing_real === null };
    if (r.today) return { title: labels.cashToday, rows: [closing, margin] };
    return {
      title: r.label,
      rows: [
        { label: labels.in, value: formatCentsRound(r.collections), color: FINANCE_COLORS.in },
        ...(r.forecast > 0 ? [{ label: labels.inPending, value: formatCentsRound(r.pending) }, { label: labels.inForecast, value: formatCentsRound(r.forecast) }] : []),
        { label: labels.out, value: formatCentsRound(r.out_abs), color: FINANCE_COLORS.out },
        closing,
        margin,
      ],
      note: onPeriodClick && labels.clickPeriod,
    };
  };

  return (
    <SeriesChart
      type="bar"
      label={labels.chart}
      data={rows}
      index="start"
      height={height}
      formatIndex={(start) => (start === TODAY_KEY ? labels.today : formatPeriodAxis(byStart.get(start)!, data.horizon))}
      formatValue={formatCentsRound}
      formatAxis={formatCentsCompact}
      series={[
        { key: "collections", label: labels.in, color: FINANCE_COLORS.in },
        { key: "out_abs", label: labels.out, color: FINANCE_COLORS.out },
        ...(rows.some((r) => r.closing_real !== null) ? [{ key: "closing_real" as const, label: labels.balance, color: FINANCE_COLORS.net, type: "line" as const }] : []),
        { key: "closing_forecast", label: labels.balanceForecast, color: FINANCE_COLORS.net, type: "line", dashed: true },
      ]}
      endText={rows.length ? { closing_forecast: `${labels.balance} ${formatCentsCompact(rows[rows.length - 1].closing_cents)}` } : {}}
      target={{ value: data.cushion_cents, label: labels.cushionLabel(formatCentsRound(data.cushion_cents)) }}
      // Debajo de la línea, salvo que ahí se junte con el eje.
      points={point && [{ ...point, below: point.value - bottom > (top - bottom) * 0.25 }]}
      barOpacity={(r) => (chosen && r.start !== chosen ? 0.35 : r.actual ? 0.5 : 1)}
      tooltip={tooltip}
      onSelect={onPeriodClick && ((r) => !r.today && onPeriodClick(r.start))}
    />
  );
}
