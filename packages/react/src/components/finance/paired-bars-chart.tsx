import { SeriesChart } from "../charts/series-chart";
import type { PairedBarRow } from "./chart-data";
import { capFirst, formatCentsCompact, formatCentsRound, formatMonthAxis, formatMonthLong } from "./format";
import { FINANCE_COLORS } from "./ui";

export interface PairedBarsChartLabels {
  /** Qué enseña, para el lector de pantalla. */
  chart: string;
  net: string;
  in: string;
  out: string;
  /** Debajo, seguido de los meses que llevan *. */
  incompleteMonth: string;
  incompleteNote: string;
  clickMonth: string;
}

export const DEFAULT_PAIRED_BARS_CHART_LABELS: PairedBarsChartLabels = {
  chart: "Ingresos y gastos por mes",
  net: "Resultado",
  in: "Entradas",
  out: "Salidas",
  incompleteMonth: "Con costes incompletos",
  incompleteNote: "Mes con costes incompletos: faltan compras en Holded.",
  clickMonth: "Clic para ver el detalle del mes",
};

/** Del más oscuro al más claro, siempre en el mismo orden: el color dice qué es, no cuánto. */
const TONES = {
  in: [FINANCE_COLORS.in, FINANCE_COLORS.in2, FINANCE_COLORS.in3, FINANCE_COLORS.plan],
  out: [FINANCE_COLORS.out, FINANCE_COLORS.out2, FINANCE_COLORS.out3, FINANCE_COLORS.plan],
};

export interface PairedBarsChartProps {
  rows: PairedBarRow[];
  height?: number;
  /** Meses a los que les faltan compras: llevan un * y sus barras salen más claras. */
  incompleteMonths?: string[];
  onMonthClick?(month: string): void;
  /** Nombre de la línea, si no es «Resultado». */
  netLabel?: string;
  labels?: Partial<PairedBarsChartLabels>;
}

/** Lo que entra junto a lo que sale, cada mes, y una línea con lo que queda. */
export function PairedBarsChart({ rows, height = 300, incompleteMonths = [], onMonthClick, netLabel, labels: labelsProp }: PairedBarsChartProps) {
  const labels = { ...DEFAULT_PAIRED_BARS_CHART_LABELS, ...labelsProp };
  const net = netLabel ?? labels.net;
  const partsOf = (side: "in" | "out") =>
    (rows[0]?.[side] ?? [])
      .map((part, i) => ({ key: `${side}${i}`, label: part.label, color: TONES[side][i] ?? FINANCE_COLORS.plan, stack: side, cents: (row: PairedBarRow) => row[side][i]?.cents ?? 0 }))
      .filter((part) => rows.some(part.cents));
  const [ins, outs] = [partsOf("in"), partsOf("out")];
  const parts = [...ins, ...outs];
  const data = rows.map((row) => ({ month: row.month, net: row.net_cents, ...Object.fromEntries(parts.map((p) => [p.key, p.cents(row)])) }) as { month: string; net: number } & Record<string, number | string>);
  const incomplete = (month: string) => incompleteMonths.includes(month);
  const incompleteShown = rows.map((r) => r.month).filter(incomplete);

  return (
    <div className="flex flex-col gap-2">
      <SeriesChart
        type="bar"
        label={labels.chart}
        data={data}
        index="month"
        height={height}
        formatIndex={(month) => capFirst(formatMonthAxis(month)) + (incomplete(month) ? "*" : "")}
        formatValue={formatCentsRound}
        formatAxis={formatCentsCompact}
        endLabels={false}
        series={[...parts.map(({ cents: _, ...part }) => part), { key: "net", label: net, color: FINANCE_COLORS.net, type: "line" }]}
        barOpacity={(row) => (incomplete(row.month) ? 0.5 : 1)}
        tooltip={({ month }) => {
          const row = rows.find((r) => r.month === month)!;
          const list = (side: typeof ins, total: string) => [
            ...side.map((p) => ({ label: p.label, value: formatCentsRound(p.cents(row)), color: p.color })),
            { label: total, value: formatCentsRound(side.reduce((sum, p) => sum + p.cents(row), 0)), strong: true },
          ];
          return {
            title: capFirst(formatMonthLong(month)),
            rows: [...list(ins, labels.in), ...list(outs, labels.out), { label: net, value: formatCentsRound(row.net_cents), color: FINANCE_COLORS.net, strong: true }],
            note: incomplete(month) ? labels.incompleteNote : onMonthClick && labels.clickMonth,
          };
        }}
        onSelect={onMonthClick && ((row) => onMonthClick(row.month))}
      />
      {incompleteShown.length > 0 && (
        <p className="text-center text-xs text-muted-foreground">
          {`* ${labels.incompleteMonth}: ${incompleteShown.map(formatMonthAxis).join(", ")}`}
        </p>
      )}
    </div>
  );
}
