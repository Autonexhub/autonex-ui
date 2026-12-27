import type { AgingBucketKey, FinanceAging, MrrMovementMonth, PnlMonth } from "./types";

/** De lo que manda la API a las filas de las gráficas de Finanzas. */

export interface ChartSegment<K extends string = string> {
  key: K;
  label: string;
  cents: number;
}

/** Un mes: lo que entra y lo que sale, por partes, y lo que queda. */
export interface PairedBarRow {
  month: string;
  in: ChartSegment[];
  out: ChartSegment[];
  net_cents: number;
}

export type AgingFiveKey = 'por_vencer' | '1_30' | '31_60' | '60_mas' | 'sin_vencimiento';

export interface AgingBarBucket {
  key: AgingFiveKey;
  label: string;
  cents: number;
  count?: number;
}

const PAIRED_LABELS = {
  recurring: 'Recurrente',
  services: 'Servicios',
  usage: 'Consumo',
  other: 'Otros',
  cost_to_serve: 'Coste de servir',
  opex: 'Gastos de explotación',
};
export type PairedLabelKey = keyof typeof PAIRED_LABELS;

/** PyG mensual → barras pareadas. El neto es el resultado del mes que manda la API (no se recalcula). */
export function pairedRowsFromSeries(
  series: PnlMonth[],
  labels: Partial<Record<PairedLabelKey, string>> = {},
): PairedBarRow[] {
  const l = { ...PAIRED_LABELS, ...labels };
  return series.map((m) => ({
    month: m.month,
    in: (['recurring', 'services', 'usage', 'other'] as const).map((k) => ({ key: k, label: l[k], cents: m.revenue[k] ?? 0 })),
    out: [
      { key: 'cost_to_serve', label: l.cost_to_serve, cents: m.cost_to_serve_cents },
      { key: 'opex', label: l.opex, cents: m.opex_cents },
    ],
    net_cents: m.result_cents,
  }));
}

/** `-Math.abs` sin dejar un -0 suelto. */
const negative = (c: number): number => -Math.abs(c) || 0;

const AGING_LABELS: Record<AgingFiveKey, string> = {
  por_vencer: 'Por vencer',
  '1_30': '1–30 días',
  '31_60': '31–60 días',
  '60_mas': 'Más de 60 días',
  sin_vencimiento: 'Sin vencimiento',
};

const AGING_SOURCE: Record<AgingFiveKey, AgingBucketKey[]> = {
  por_vencer: ['por_vencer'],
  '1_30': ['1_30'],
  '31_60': ['31_60'],
  '60_mas': ['61_90', '90_mas'],
  sin_vencimiento: ['sin_vencimiento'],
};

/** Seis tramos de la API → cinco de la barra: «61–90» y «más de 90» se funden en «más de 60». */
export function agingFiveBuckets(aging: FinanceAging, labels: Partial<Record<AgingFiveKey, string>> = {}): AgingBarBucket[] {
  return (Object.keys(AGING_SOURCE) as AgingFiveKey[]).map((key) => {
    const src = aging.buckets.filter((b) => AGING_SOURCE[key].includes(b.key));
    const apiLabel = src.length === 1 && AGING_SOURCE[key].length === 1 ? src[0].label : undefined;
    return {
      key,
      label: labels[key] ?? apiLabel ?? AGING_LABELS[key],
      cents: src.reduce((s, b) => s + b.pending_cents, 0),
      count: src.reduce((s, b) => s + b.count, 0),
    };
  });
}

export type BridgeStepKey = 'start' | 'new' | 'expansion' | 'reactivation' | 'contraction' | 'churn' | 'paused' | 'timing' | 'end';

export interface BridgeStep {
  key: BridgeStepKey;
  label: string;
  /** Importe con signo (inicio y fin, el total del mes). */
  cents: number;
  /** Desde dónde flota la barra (0 en inicio y fin). */
  base: number;
  /** Largo de la barra, siempre ≥ 0. */
  value: number;
  kind: 'total' | 'up' | 'down';
}

export const DEFAULT_BRIDGE_STEP_LABELS: Record<BridgeStepKey, string> = {
  start: 'MRR inicial',
  new: 'Nuevo',
  expansion: 'Expansión',
  reactivation: 'Reactivación',
  contraction: 'Contracción',
  churn: 'Churn',
  paused: 'En pausa',
  timing: 'Sin facturar / atrasadas',
  end: 'MRR final',
};

/**
 * Puente del mes (cascada): inicio, sumas, restas, «en pausa» (con signo: entrar en pausa resta, reanudar suma; solo
 * si viene `paused_cents`), «sin facturar / atrasadas» y fin. Los pasos a 0 se omiten salvo
 * inicio y fin. Contracción y churn restan venga como venga el signo. Si la respuesta es antigua (sin start/end/timing),
 * el inicio es 0 y el fin sale de sumar, para que siempre cierre: end = start + Σ pasos.
 */
export function bridgeSteps(row: MrrMovementMonth, labels: Partial<Record<BridgeStepKey, string>> = {}): BridgeStep[] {
  const l = { ...DEFAULT_BRIDGE_STEP_LABELS, ...labels };
  const start = row.start_cents ?? 0;
  const moves: [BridgeStepKey, number][] = [
    ['new', row.new_cents],
    ['expansion', row.expansion_cents],
    ['reactivation', row.reactivation_cents ?? 0],
    ['contraction', negative(row.contraction_cents)],
    ['churn', negative(row.churn_cents)],
    ['paused', row.paused_cents ?? 0],
    ['timing', row.timing_cents ?? 0],
  ];
  const steps: BridgeStep[] = [{ key: 'start', label: l.start, cents: start, base: 0, value: start, kind: 'total' }];
  let run = start;
  for (const [key, cents] of moves) {
    if (cents === 0) continue;
    const base = cents > 0 ? run : run + cents;
    run += cents;
    steps.push({ key, label: l[key], cents, base, value: Math.abs(cents), kind: cents > 0 ? 'up' : 'down' });
  }
  steps.push({ key: 'end', label: l.end, cents: run, base: 0, value: run, kind: 'total' });
  return steps;
}
