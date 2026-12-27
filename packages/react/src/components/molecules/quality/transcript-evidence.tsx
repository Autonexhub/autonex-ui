import * as React from "react";
import { PhoneDisconnectIcon, PhoneIcon } from "@phosphor-icons/react";
import { Badge } from "../../ui/badge";
import { Bubble, BubbleContent } from "../../ui/bubble";
import { Marker, MarkerContent, MarkerIcon } from "../../ui/marker";
import { Message, MessageContent, MessageHeader } from "../../ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScroller,
} from "../../ui/message-scroller";
import { cn } from "../../../lib/utils";
import { MomentButton } from "./evidence";
import { formatOffset } from "./format";

export interface TranscriptTurn {
  index: number;
  role: "user" | "assistant" | "agent" | "system" | string;
  text: string;
  /** Segundo de la llamada. */
  t?: number | null;
}

export interface TranscriptEvidenceHandle {
  scrollToTurn: (index: number) => void;
}

export interface TranscriptEvidenceProps {
  turns: TranscriptTurn[];
  /** Segundos que duró la llamada: con ellos se ve dónde empieza y dónde acaba. */
  duration?: number | null;
  /** El turno de la cita elegida: se marca y se lleva a la vista. */
  highlightIndex?: number | null;
  /** Turnos con un hallazgo: lo dicen junto al nombre. */
  highlightIndexes?: number[];
  onSeek?: (seconds: number, turn: TranscriptTurn) => void;
  roleLabels?: Partial<Record<string, string>>;
  maxHeight?: number | string;
  emptyLabel?: string;
  evidenceLabel?: string;
  goToLabel?: string;
  startLabel?: string;
  endLabel?: string;
  className?: string;
}

export const DEFAULT_TRANSCRIPT_ROLE_LABELS: Record<string, string> = {
  user: "Cliente",
  contact: "Cliente",
  assistant: "Agente",
  bot: "Agente",
  agent: "Persona",
};

/** Cada cual con su globo: el cliente a la izquierda; el agente y la persona del centro, a la derecha. */
const SPEAKERS: Record<string, { align: "start" | "end"; variant: "muted" | "agent" | "tinted" }> = {
  user: { align: "start", variant: "muted" },
  contact: { align: "start", variant: "muted" },
  assistant: { align: "end", variant: "agent" },
  bot: { align: "end", variant: "agent" },
  agent: { align: "end", variant: "tinted" },
};

/** La transcripción de una llamada como una conversación, con los turnos que tienen un hallazgo y el salto a cada segundo. */
export const TranscriptEvidence = React.forwardRef<TranscriptEvidenceHandle, TranscriptEvidenceProps>(function TranscriptEvidence(
  { emptyLabel = "Sin transcripción", className, ...props },
  ref,
) {
  if (!props.turns.length) return <p className={cn("text-sm text-muted-foreground", className)}>{emptyLabel}</p>;
  return (
    <MessageScrollerProvider defaultScrollPosition="start">
      <Turns ref={ref} className={className} {...props} />
    </MessageScrollerProvider>
  );
});

const Turns = React.forwardRef<TranscriptEvidenceHandle, Omit<TranscriptEvidenceProps, "emptyLabel">>(function Turns(
  {
    turns,
    duration,
    highlightIndex,
    highlightIndexes,
    onSeek,
    roleLabels,
    maxHeight = 480,
    evidenceLabel = "Hallazgo",
    goToLabel,
    startLabel = "Inicio de la llamada",
    endLabel = "Fin de la llamada",
    className,
  },
  ref,
) {
  const { scrollToMessage } = useMessageScroller();
  const scrollToTurn = React.useCallback(
    (index: number) => void scrollToMessage(String(index), { align: "center", behavior: "smooth" }),
    [scrollToMessage],
  );
  React.useImperativeHandle(ref, () => ({ scrollToTurn }), [scrollToTurn]);
  React.useEffect(() => {
    if (highlightIndex != null) scrollToTurn(highlightIndex);
  }, [highlightIndex, scrollToTurn]);

  return (
    <MessageScroller className={cn("h-auto", className)} style={{ maxHeight }}>
      {/* Sin línea hasta la que llegar, se desvanece también arriba. El original solo lo hace abajo. */}
      <MessageScrollerViewport className="scroll-fade-y! [--scroll-fade-mask:initial]!">
        <MessageScrollerContent className="gap-4 p-1">
          {duration != null && (
            <Marker variant="separator">
              <MarkerIcon>
                <PhoneIcon />
              </MarkerIcon>
              <MarkerContent>{startLabel}</MarkerContent>
            </Marker>
          )}
          {turns.map((turn) => {
            const active = highlightIndex === turn.index;
            const speaker = SPEAKERS[turn.role];
            const name = roleLabels?.[turn.role] ?? DEFAULT_TRANSCRIPT_ROLE_LABELS[turn.role] ?? turn.role;
            return (
              <MessageScrollerItem
                key={turn.index}
                messageId={String(turn.index)}
                data-turn-index={turn.index}
                aria-current={active || undefined}
              >
                {speaker ? (
                  <Message align={speaker.align}>
                    <MessageContent className="gap-1">
                      <MessageHeader className="gap-2">
                        {name}
                        {highlightIndexes?.includes(turn.index) && <Badge variant="warning">{evidenceLabel}</Badge>}
                        {turn.t != null &&
                          (onSeek ? (
                            <MomentButton tOffsetS={turn.t} goToLabel={goToLabel} onSeek={() => onSeek(Number(turn.t), turn)} />
                          ) : (
                            <span className="font-normal tabular-nums">{formatOffset(turn.t)}</span>
                          ))}
                      </MessageHeader>
                      <Bubble variant={speaker.variant} align={speaker.align}>
                        <BubbleContent className={cn("whitespace-pre-wrap", active && "border-ring")}>{turn.text}</BubbleContent>
                      </Bubble>
                    </MessageContent>
                  </Message>
                ) : (
                  <Marker variant="separator">
                    <MarkerContent>{turn.text}</MarkerContent>
                  </Marker>
                )}
              </MessageScrollerItem>
            );
          })}
          {duration != null && (
            <Marker variant="separator">
              <MarkerIcon>
                <PhoneDisconnectIcon />
              </MarkerIcon>
              <MarkerContent>{`${endLabel}, ${formatOffset(duration)}`}</MarkerContent>
            </Marker>
          )}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  );
});
