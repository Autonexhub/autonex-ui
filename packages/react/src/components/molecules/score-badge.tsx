import { formatNumber } from "../../lib/format";
import type { BadgeProps } from "../../lib/props";
import { Badge } from "../ui/badge";

export interface ScoreBadgeProps extends Omit<BadgeProps, "variant" | "asChild" | "children"> {
  /** Nota, en la escala de `scale`. Sin nota se pinta un guion. */
  score: number | null | undefined;
  /** Máximo de la escala: 5 (AutonexScore), 10 (RAP), 100 o el de una rúbrica. Por defecto, 100. */
  scale?: number;
}

/**
 * Única pieza para las notas. Umbrales en porcentaje de la escala: desde el 80 % verde, desde el 60 % ámbar y
 * el resto rojo. En la escala de 1 a 5: 4 y 5 verde, 3 ámbar, 1 y 2 rojo.
 */
export function ScoreBadge({ score, scale = 100, ...props }: ScoreBadgeProps) {
  if (score === null || score === undefined || Number.isNaN(Number(score))) {
    return (
      <Badge variant="secondary" {...props}>
        —
      </Badge>
    );
  }
  const pct = (Number(score) / scale) * 100;
  return (
    <Badge variant={pct >= 80 ? "success" : pct >= 60 ? "warning" : "destructive"} {...props}>
      {formatNumber(Number(score))}
    </Badge>
  );
}
