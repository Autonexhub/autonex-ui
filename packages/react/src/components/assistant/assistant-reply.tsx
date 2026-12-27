import { useEffect, useState, type ComponentProps } from "react";
import {
  ArrowCounterClockwiseIcon,
  BirdIcon,
  ChartLineUpIcon,
  ChatCircleIcon,
  CheckCircleIcon,
  CheckIcon,
  CopyIcon,
  ProhibitIcon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "@phosphor-icons/react";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../ui/item";
import { Message, MessageContent, MessageFooter, MessageHeader } from "../ui/message";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../ui/trace";
import {
  AssistantSteps,
  changeIcon,
  DEFAULT_ASSISTANT_STEPS_LABELS,
  StepIcon,
  type AssistantStepsLabels,
} from "./assistant-steps";
import type {
  AssistantFeedback,
  AssistantOption,
  AssistantProposal,
  AssistantStep,
  AssistantThreadBotMessage,
  AssistantThreadResult,
} from "./types";
import { useWordReveal } from "./use-word-reveal";

export interface AssistantReplyLabels extends AssistantStepsLabels {
  /** Nombre del asistente en el encabezado del turno. */
  assistantName: string;
  retry: string;
  copy?: string;
  copied?: string;
  like?: string;
  dislike?: string;
  confirm?: string;
  cancel?: string;
  /** Lo que queda de un cambio una vez contestado. */
  proposalStatus?: Record<NonNullable<AssistantProposal["status"]>, string>;
  /** «Ha usado 2 conversaciones»; `conversations` es falso si hay algo que no lo es. */
  sources?: (count: number, conversations: boolean) => string;
}

export const DEFAULT_ASSISTANT_REPLY_LABELS: Required<AssistantReplyLabels> = {
  ...DEFAULT_ASSISTANT_STEPS_LABELS,
  assistantName: "Rambo IA",
  retry: "Reintentar",
  copy: "Copiar",
  copied: "Copiado",
  like: "Buena respuesta",
  dislike: "Mala respuesta",
  confirm: "Confirmar",
  cancel: "Cancelar",
  proposalStatus: {
    running: "Haciendo el cambio",
    confirmed: "Cambio confirmado",
    cancelled: "Cambio cancelado",
    error: "No se ha podido hacer el cambio",
  },
  sources: (n, conversations) =>
    `Ha usado ${n} ${conversations ? (n === 1 ? "conversación" : "conversaciones") : n === 1 ? "fuente" : "fuentes"}`,
};

/** Lo que la app puede atender de una respuesta: sin la función, el botón no sale. */
export interface AssistantReplyActions {
  onRevealed?: (id: string) => void;
  onRetry?: (question: string) => void;
  onOpenResult?: (result: AssistantThreadResult) => void;
  /** Sí o no a un cambio propuesto. */
  onProposal?: (proposal: AssistantProposal, confirmed: boolean) => void;
  /** Opción elegida ante una duda. */
  onOption?: (option: AssistantOption) => void;
  /** Pulgar puesto (`null` al quitarlo). */
  onFeedback?: (message: AssistantThreadBotMessage, value: AssistantFeedback | null) => void;
}

export interface AssistantReplyProps extends AssistantReplyActions {
  /** Sin mensaje, el asistente sigue trabajando y solo se ven sus pasos. */
  message?: AssistantThreadBotMessage;
  /** Pasos del turno en marcha. */
  steps?: AssistantStep[];
  thinkingWord?: string;
  /** El nombre solo sale cuando cambia el turno. */
  showHeader: boolean;
  /** Es lo último de la conversación: se escribe palabra a palabra y se puede contestar. */
  last: boolean;
  labels: Required<AssistantReplyLabels>;
}

/**
 * Turno del asistente, con los patrones de shadcn para agentes: los pasos (Task), la respuesta sin burbuja, el cambio
 * que pide permiso (Confirmation), las opciones de una duda (Suggestion), las acciones (Message) y lo que ha usado
 * (Sources).
 */
export function AssistantReply({ message, steps, thinkingWord, showHeader, last, labels: l, ...actions }: AssistantReplyProps) {
  return (
    <Message data-role="assistant">
      <MessageContent className="gap-3">
        {showHeader && (
          <MessageHeader className="gap-2 px-0 text-sm font-normal text-ai">
            <BirdIcon className="size-4 shrink-0" />
            {l.assistantName}
          </MessageHeader>
        )}
        <AssistantSteps steps={message ? message.steps : steps} working={!message} word={thinkingWord} labels={l} />
        {message && <Answer key={message.id} message={message} last={last} labels={l} {...actions} />}
      </MessageContent>
    </Message>
  );
}

type AnswerProps = AssistantReplyActions & Pick<AssistantReplyProps, "last" | "labels"> & { message: AssistantThreadBotMessage };

/** Un resultado cuyo `url` no lleva a una página (`action:…`, `clarify:…`) es un botón, no una fuente. */
const isButton = (r: AssistantThreadResult) => /^(action|clarify):/.test(r.url);

function Answer({ message, last, labels: l, onRevealed, onRetry, onOpenResult, onProposal, onOption, onFeedback }: AnswerProps) {
  const { tokens, visibleWords, done } = useWordReveal(message.content, {
    enabled: last && !message.revealed,
    onDone: () => onRevealed?.(message.id),
  });
  const retry = onRetry && message.question && (last || message.error) ? () => onRetry(message.question!) : undefined;
  const buttons = message.results.filter(isButton);
  const sources = message.results.filter((r) => !isButton(r));

  return (
    <>
      {message.content && (
        <p className="whitespace-pre-wrap leading-relaxed wrap-anywhere">
          {tokens.map((t, i) =>
            t.space ? t.text : (
              <span
                key={i}
                className={cn("transition-opacity duration-200", t.wordIndex < visibleWords ? "opacity-100" : "opacity-0")}
              >
                {t.text}
              </span>
            ),
          )}
        </p>
      )}

      {done && (
        <>
          {message.proposal && (
            <Proposal proposal={message.proposal} steps={message.steps} onProposal={onProposal} labels={l} />
          )}

          {last && message.options && onOption && (
            <Choices choices={message.options.map((o) => ({ label: o.label, onClick: () => onOption(o) }))} />
          )}
          {buttons.length > 0 && (
            <Choices choices={buttons.map((r) => ({ label: r.title, onClick: () => onOpenResult?.(r) }))} />
          )}

          {message.error && retry && (
            <Button variant="outline" size="sm" className="self-start" onClick={retry}>
              <ArrowCounterClockwiseIcon data-icon="inline-start" />
              {l.retry}
            </Button>
          )}
          {/* Una pregunta suya se contesta, no se copia ni se valora. */}
          {!message.error && !message.options && !message.proposal && (
            <Actions message={message} onRetry={retry} onFeedback={onFeedback} labels={l} />
          )}

          {sources.length > 0 && <Sources sources={sources} onOpen={onOpenResult} labels={l} />}
        </>
      )}
    </>
  );
}

function Proposal({ proposal, steps, onProposal, labels: l }: Pick<AnswerProps, "onProposal" | "labels"> & {
  proposal: AssistantProposal;
  steps?: AssistantStep[];
}) {
  const { status } = proposal;
  if (status) {
    const mark = status === "running" || status === "error" ? status : undefined;
    return (
      <Trace>
        <TraceLine status={mark}>
          <TraceIcon><StepIcon status={mark} icon={status === "cancelled" ? ProhibitIcon : undefined} /></TraceIcon>
          <TraceTitle>{l.proposalStatus[status]}</TraceTitle>
        </TraceLine>
      </Trace>
    );
  }

  const Icon = changeIcon(steps);
  return (
    <Item variant="outline" size="sm">
      <ItemMedia variant="icon"><Icon /></ItemMedia>
      <ItemContent>
        <ItemTitle>{proposal.title}</ItemTitle>
        {proposal.description && <ItemDescription>{proposal.description}</ItemDescription>}
      </ItemContent>
      {onProposal && (
        <ItemActions className="basis-full justify-end">
          <Button size="sm" variant="outline" onClick={() => onProposal(proposal, false)}>{l.cancel}</Button>
          <Button size="sm" onClick={() => onProposal(proposal, true)}>{l.confirm}</Button>
        </ItemActions>
      )}
    </Item>
  );
}

/** Respuestas de un clic. En varias filas si hace falta: para elegir hay que verlas todas. */
function Choices({ choices }: { choices: { label: string; onClick: () => void }[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {choices.map((c, i) => (
        <Button key={i} variant="outline" size="sm" onClick={c.onClick}>{c.label}</Button>
      ))}
    </div>
  );
}

const COPIED_MS = 2000;

function Actions({ message, onRetry, onFeedback, labels: l }: Pick<AnswerProps, "message" | "onFeedback" | "labels"> & {
  onRetry?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState(message.feedback ?? null);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), COPIED_MS);
    return () => window.clearTimeout(id);
  }, [copied]);

  const rate = (value: AssistantFeedback) => {
    const next = feedback === value ? null : value;
    setFeedback(next);
    onFeedback?.(message, next);
  };

  return (
    <MessageFooter className="-ml-2 px-0">
      <Action
        label={copied ? l.copied : l.copy}
        onClick={() => void navigator.clipboard.writeText(message.content).then(() => setCopied(true))}
      >
        {copied ? <CheckIcon /> : <CopyIcon />}
      </Action>
      {onFeedback && (
        <>
          <Action label={l.like} aria-pressed={feedback === "like"} onClick={() => rate("like")}>
            <ThumbsUpIcon weight={feedback === "like" ? "fill" : "regular"} />
          </Action>
          <Action label={l.dislike} aria-pressed={feedback === "dislike"} onClick={() => rate("dislike")}>
            <ThumbsDownIcon weight={feedback === "dislike" ? "fill" : "regular"} />
          </Action>
        </>
      )}
      {onRetry && (
        <Action label={l.retry} onClick={onRetry}>
          <ArrowCounterClockwiseIcon />
        </Action>
      )}
    </MessageFooter>
  );
}

function Action({ label, ...props }: ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" size="icon-sm" aria-label={label} {...props} />
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

function Sources({ sources, onOpen, labels: l }: Pick<AnswerProps, "labels"> & {
  sources: AssistantThreadResult[];
  onOpen?: (result: AssistantThreadResult) => void;
}) {
  return (
    <Trace>
      <TraceCollapsible>
        <TraceCollapsibleTrigger>
          <TraceLine>
            <TraceIcon><CheckCircleIcon /></TraceIcon>
            <TraceTitle>{l.sources(sources.length, sources.every((r) => r.type === "conversation"))}</TraceTitle>
          </TraceLine>
        </TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <Trace>
            {sources.map((r, i) => (
              <a
                key={r.id ?? i}
                href={r.url}
                onClick={(e) => {
                  if (!onOpen) return;
                  e.preventDefault();
                  onOpen(r);
                }}
              >
                <TraceLine>
                  <TraceIcon>{r.type === "conversation" ? <ChatCircleIcon /> : <ChartLineUpIcon />}</TraceIcon>
                  <TraceTitle>
                    {r.title}
                    {r.subtitle && <span className="ml-2">{r.subtitle}</span>}
                  </TraceTitle>
                </TraceLine>
              </a>
            ))}
          </Trace>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    </Trace>
  );
}
