import { PlayIcon } from "@phosphor-icons/react";
import { Button } from "../../ui/button";
import { momentLabel } from "./format";
import { RAP_TEXTS, rapTexts } from "./texts";

/** Cita literal que prueba una puerta o un hallazgo, con el turno y el segundo de la llamada si se conocen. */
export interface EvidenceQuote {
  quote: string;
  reason?: string | null;
  turnIndex?: number | null;
  tOffsetS?: number | null;
}

export const DEFAULT_GO_TO_LABEL = RAP_TEXTS.es.goTo;

interface MomentProps extends Pick<EvidenceQuote, "tOffsetS" | "turnIndex"> {
  goToLabel?: string;
  /** Sin él, o sin saber cuándo fue, no hay botón. */
  onSeek?: () => void;
}

export interface MomentButtonProps extends MomentProps {
  className?: string;
}

/** Salta a un momento de la llamada: «0:41», o «turno 4» si no se sabe el segundo. */
export function MomentButton({ tOffsetS, turnIndex, goToLabel = rapTexts().goTo, onSeek, className }: MomentButtonProps) {
  const moment = momentLabel(tOffsetS, turnIndex);
  if (!onSeek || !moment) return null;
  return (
    <Button type="button" variant="ghost" size="xs" className={className} aria-label={`${goToLabel} ${moment}`} title={goToLabel} onClick={onSeek}>
      <PlayIcon weight="fill" data-icon="inline-start" />
      <span className="tabular-nums">{moment}</span>
    </Button>
  );
}

/** La cita que lo prueba, por qué, y el salto a ese momento. */
export function Evidence({ quote, reason, ...moment }: Partial<EvidenceQuote> & MomentProps) {
  return (
    <div className="flex items-start gap-2 border-l-2 pl-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {quote && <blockquote className="italic">«{quote}»</blockquote>}
        {reason && <p className="text-muted-foreground">{reason}</p>}
      </div>
      <MomentButton {...moment} />
    </div>
  );
}
