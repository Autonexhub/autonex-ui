import { formatNumber } from "../../lib/format";
import { InfoTip } from "../molecules/info-tip";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Progress } from "../ui/progress";
import { milestoneProgress } from "./forecast-view";
import { formatCentsCompact, formatCentsRound, formatMonthAxis } from "./format";

export interface MilestoneProgressLabels {
  title: string;
  info: string;
  none: string;
  /** «Hoy 49,5 mil € al año, el 30 % de los 166 mil € de mar 27». */
  line: (v: { now: string; target: string; month: string; pct: string }) => string;
  /** «Faltan 117.000 €, con 12.000 € de ingreso mensual nuevo cada mes». */
  gap: (v: { gap: string; mrr: string }) => string;
  gapOnly: (v: { gap: string }) => string;
  aria: (target: string) => string;
}

export const DEFAULT_MILESTONE_PROGRESS_LABELS: MilestoneProgressLabels = {
  title: "Siguiente hito",
  info: "Los hitos del plan son los del escenario Cielo: es el que el plan quiere alcanzar.",
  none: "Sin hitos pendientes",
  line: ({ now, target, month, pct }) => `Hoy ${now} al año, el ${pct} % de los ${target} de ${month}`,
  gap: ({ gap, mrr }) => `Faltan ${gap}, con ${mrr} de ingreso mensual nuevo cada mes`,
  gapOnly: ({ gap }) => `Faltan ${gap}`,
  aria: (target) => `Avance hacia el hito de ${target}`,
};

export interface MilestoneProgressValue {
  month: string;
  arr_cents: number;
  arr_now_cents: number;
  progress_bp?: number;
  required_new_mrr_cents?: number;
}

/** El siguiente hito del plan: cuánto se ingresa hoy al año, qué parte es y qué falta. Sin hito pendiente, lo dice. */
export function MilestoneProgress({
  milestone,
  className,
  labels: labelsProp,
}: {
  milestone: MilestoneProgressValue | null;
  className?: string;
  labels?: Partial<MilestoneProgressLabels>;
}) {
  const labels = { ...DEFAULT_MILESTONE_PROGRESS_LABELS, ...labelsProp };
  if (!milestone) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardDescription>{labels.title}</CardDescription>
          <CardTitle>{labels.none}</CardTitle>
        </CardHeader>
      </Card>
    );
  }
  const { pct, gapCents } = milestoneProgress(milestone);
  const target = formatCentsCompact(milestone.arr_cents);
  return (
    <Card className={className}>
      <CardHeader>
        <CardDescription className="flex items-center gap-1">
          {labels.title}
          <InfoTip label={labels.title}>{labels.info}</InfoTip>
        </CardDescription>
        <CardTitle className="tabular-nums">
          {labels.line({ now: formatCentsCompact(milestone.arr_now_cents), target, month: formatMonthAxis(milestone.month), pct: formatNumber(Math.round(pct)) })}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Progress value={pct} aria-label={labels.aria(target)} />
        <p className="text-muted-foreground tabular-nums">
          {milestone.required_new_mrr_cents !== undefined
            ? labels.gap({ gap: formatCentsRound(gapCents), mrr: formatCentsRound(milestone.required_new_mrr_cents) })
            : labels.gapOnly({ gap: formatCentsRound(gapCents) })}
        </p>
      </CardContent>
    </Card>
  );
}
