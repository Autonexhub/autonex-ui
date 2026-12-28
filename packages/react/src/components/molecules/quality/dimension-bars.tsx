import { Field, FieldTitle } from "../../ui/field";
import { Progress } from "../../ui/progress";
import { formatNumber } from "../../../lib/format";
import { cn } from "../../../lib/utils";
import { RAP_TEXTS, rapTexts } from "./texts";

export type DimensionKey = "ve" | "pr" | "co" | "te";

export interface RapDimension {
  key: DimensionKey;
  code: string;
  label: string;
  weight: number;
}

/** Dimensiones RAP y sus pesos (config/rap-weights.yaml; los pesos están pendientes de calibrar). */
export const RAP_DIMENSIONS: RapDimension[] = [
  { key: "ve", code: "VE", label: RAP_TEXTS.es.dimensions.ve, weight: 32 },
  { key: "pr", code: "PR", label: RAP_TEXTS.es.dimensions.pr, weight: 30 },
  { key: "co", code: "CO", label: RAP_TEXTS.es.dimensions.co, weight: 22 },
  { key: "te", code: "TE", label: RAP_TEXTS.es.dimensions.te, weight: 16 },
];

export interface DimensionBarsProps {
  values: Partial<Record<DimensionKey, number | null>>;
  dimensions?: RapDimension[];
  /** Por debajo, la barra va en ámbar; 20 puntos más abajo, en rojo. */
  threshold?: number;
  showWeights?: boolean;
  unevaluatedLabel?: string;
  weightLabel?: (w: number) => string;
  className?: string;
}

const tone = (value: number, threshold: number) =>
  value >= threshold
    ? "*:data-[slot=progress-indicator]:bg-success"
    : value >= threshold - 20
      ? "*:data-[slot=progress-indicator]:bg-warning"
      : "*:data-[slot=progress-indicator]:bg-destructive";

/** Nota de cada dimensión, de 0 a 100. Una sin nota dice «Sin evaluar»: nunca es un 0. */
export function DimensionBars({
  values,
  dimensions = RAP_DIMENSIONS.map((d) => ({ ...d, label: rapTexts().dimensions[d.key] })),
  threshold = 70,
  showWeights,
  unevaluatedLabel = rapTexts().unevaluated,
  weightLabel = rapTexts().weight,
  className,
}: DimensionBarsProps) {
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      {dimensions.map(({ key, label, weight }) => {
        const raw = values[key];
        const value = raw === null || raw === undefined || Number.isNaN(Number(raw)) ? null : Math.max(0, Math.min(100, Number(raw)));
        return (
          <Field key={key} data-dimension={key}>
            <FieldTitle>
              {label}
              {showWeights && <span className="text-xs font-normal text-muted-foreground">{weightLabel(weight)}</span>}
              <span className={cn("ml-auto tabular-nums", value === null && "text-xs font-normal text-muted-foreground")}>
                {value === null ? unevaluatedLabel : formatNumber(value)}
              </span>
            </FieldTitle>
            {/* Sin nota no hay nada que medir: la barra vacía es solo un dibujo. */}
            {value === null ? (
              <Progress aria-hidden value={null} />
            ) : (
              <Progress role="meter" aria-label={label} value={value} className={tone(value, threshold)} />
            )}
          </Field>
        );
      })}
    </div>
  );
}
