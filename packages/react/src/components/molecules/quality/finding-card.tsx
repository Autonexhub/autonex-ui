import * as React from "react";
import { Badge } from "../../ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../../ui/card";
import { formatNumber } from "../../../lib/format";
import { cn } from "../../../lib/utils";
import { SeverityBadge, type Severity } from "./badges";
import { RAP_DIMENSIONS } from "./dimension-bars";
import { DEFAULT_GO_TO_LABEL, Evidence } from "./evidence";

export interface FindingCardLabels {
  goTo: string;
  confirmed: string;
  rejected: string;
  /** De 0 a 100. */
  confidence: (pct: number) => string;
  penalty: (points: number) => string;
}

export const DEFAULT_FINDING_CARD_LABELS: FindingCardLabels = {
  goTo: DEFAULT_GO_TO_LABEL,
  confirmed: "Confirmado",
  rejected: "Rechazado",
  confidence: (pct) => `${pct} % de confianza`,
  penalty: (p) => `${formatNumber(p, { signDisplay: "exceptZero" })} puntos`,
};

export interface FindingCardProps {
  patternCode: string;
  patternLabel?: string;
  description?: string;
  severity: Severity | string;
  dimension?: string | null;
  quote?: string | null;
  reason?: string | null;
  turnIndex?: number | null;
  tOffsetS?: number | null;
  /** 0-1. */
  confidence?: number | null;
  penalty?: number | null;
  verdict?: "unreviewed" | "confirmed" | "rejected" | string | null;
  /** El que está marcado en la transcripción. */
  active?: boolean;
  onGoTo?: () => void;
  /** Botones de revisión u otras acciones, al pie. */
  actions?: React.ReactNode;
  children?: React.ReactNode;
  labels?: Partial<FindingCardLabels>;
  className?: string;
}

/** Un hallazgo RAP: qué ha pasado, lo grave que es, la cita que lo prueba y el salto a ese momento de la llamada. */
export function FindingCard({
  patternCode, patternLabel, description, severity, dimension, quote, reason, turnIndex, tOffsetS, confidence, penalty,
  verdict, active, onGoTo, actions, children, labels, className,
}: FindingCardProps) {
  const l = { ...DEFAULT_FINDING_CARD_LABELS, ...labels };
  const facts = [
    patternLabel && patternCode,
    dimension && (RAP_DIMENSIONS.find((d) => d.key === dimension)?.label ?? dimension),
    confidence != null && l.confidence(Math.round(Number(confidence) * 100)),
    penalty != null && Number(penalty) !== 0 && l.penalty(Number(penalty)),
  ].filter(Boolean);

  return (
    <Card size="sm" data-active={active || undefined} data-verdict={verdict ?? undefined} className={cn(active && "ring-2 ring-ring", className)}>
      <CardHeader>
        <CardTitle>{patternLabel ?? patternCode}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        <CardAction>
          <SeverityBadge severity={severity} />
        </CardAction>
      </CardHeader>
      {(quote || reason || onGoTo || children) && (
        <CardContent className="flex flex-col gap-3">
          {(quote || reason || onGoTo) && (
            <Evidence quote={quote ?? undefined} reason={reason} turnIndex={turnIndex} tOffsetS={tOffsetS} goToLabel={l.goTo} onSeek={onGoTo} />
          )}
          {children}
        </CardContent>
      )}
      <CardFooter className="flex-wrap gap-x-3 gap-y-2 text-xs text-muted-foreground tabular-nums">
        {verdict === "confirmed" && <Badge variant="success">{l.confirmed}</Badge>}
        {verdict === "rejected" && <Badge variant="secondary">{l.rejected}</Badge>}
        {facts.map((fact) => (
          <span key={String(fact)}>{fact}</span>
        ))}
        {actions && <div className="ml-auto flex flex-wrap items-center gap-2">{actions}</div>}
      </CardFooter>
    </Card>
  );
}
