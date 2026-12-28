import * as React from "react";
import { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemTitle } from "../../ui/item";
import { GateBadge, type GateBadgeLabels, type GateState } from "./badges";
import { Evidence, type EvidenceQuote } from "./evidence";
import { rapTexts } from "./texts";

export interface GateRowProps {
  label: string;
  description?: string;
  state: GateState;
  lowConfidence?: boolean;
  evidence?: EvidenceQuote[];
  /** Salta al momento de una cita (en la transcripción y en el audio). */
  onSeek?: (q: EvidenceQuote) => void;
  /** Contenido extra a la derecha, antes de la etiqueta. */
  trailing?: React.ReactNode;
  badgeLabels?: GateBadgeLabels;
  lowConfidenceLabel?: string;
  goToLabel?: string;
  className?: string;
}

/** Una puerta RAP: qué mide, si está abierta y, debajo, las citas que lo prueban. */
export function GateRow({
  label, description, state, lowConfidence, evidence = [], onSeek, trailing, badgeLabels,
  lowConfidenceLabel = rapTexts().lowConfidence, goToLabel, className,
}: GateRowProps) {
  return (
    <Item className={className}>
      <ItemContent>
        <ItemTitle>{label}</ItemTitle>
        {description && <ItemDescription>{description}</ItemDescription>}
      </ItemContent>
      <ItemActions>
        {trailing}
        {lowConfidence && <span className="text-xs text-muted-foreground">{lowConfidenceLabel}</span>}
        <GateBadge state={state} labels={badgeLabels} />
      </ItemActions>
      {evidence.length > 0 && (
        <ItemFooter className="flex-col items-stretch">
          {evidence.map((q, i) => (
            <Evidence key={i} {...q} goToLabel={goToLabel} onSeek={onSeek && (() => onSeek(q))} />
          ))}
        </ItemFooter>
      )}
    </Item>
  );
}
