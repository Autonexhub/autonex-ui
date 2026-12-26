import { Badge, type BadgeProps } from "../ui/badge";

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
  const label = scale === 100 ? String(score) : Number(score).toFixed(1).replace(/\.0$/, "");
  return (
    <Badge variant={pct >= 80 ? "success" : pct >= 60 ? "warning" : "destructive"} {...props}>
      {label}
    </Badge>
  );
}
