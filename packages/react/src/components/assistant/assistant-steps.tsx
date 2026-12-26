import { useEffect, useState } from "react";
import {
  BookOpenIcon,
  CalendarBlankIcon,
  ChartLineUpIcon,
  ChatCircleIcon,
  CheckCircleIcon,
  ClockIcon,
  FlagIcon,
  PencilSimpleIcon,
  SpinnerIcon,
  UserIcon,
  UsersIcon,
  WarningCircleIcon,
  type Icon,
} from "@phosphor-icons/react";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../ui/trace";
import type { AssistantStep } from "./types";

/** Lo que se lee de un paso mientras lo da, cuando lo ha dado y si no ha podido. */
export interface AssistantStepText {
  running: string;
  done: string;
  error: string;
}

/** «mirar las clases» en sus tres formas (solo verbos en -ar). */
function phrase(verb: string, object: string): AssistantStepText {
  const root = verb.slice(0, -2);
  return {
    running: `${root[0]!.toUpperCase()}${root.slice(1)}ando ${object}`,
    done: `Ha ${root}ado ${object}`,
    error: `No ha podido ${verb} ${object}`,
  };
}

/** De qué va una herramienta por las palabras de su nombre: gana la primera que coincide. */
const TOPICS: [RegExp, Icon, AssistantStepText][] = [
  [/\b(free|availability)\b/, UsersIcon, phrase("mirar", "quién está libre")],
  [/\bhours\b/, ClockIcon, phrase("comprobar", "las horas")],
  [/\b(stats|metrics|insights|trends|breakdown|summary|overview|counts|usage|consumption)\b/, ChartLineUpIcon, phrase("mirar", "las métricas")],
  [/\b(schedule|sessions?|occurrences?|class(es)?)\b/, CalendarBlankIcon, phrase("mirar", "las clases")],
  [/\b(workers?|team|people)\b/, UsersIcon, phrase("mirar", "el equipo")],
  [/\bconversations?\b/, ChatCircleIcon, phrase("mirar", "las conversaciones")],
  [/\bincidents?\b/, FlagIcon, phrase("mirar", "las incidencias")],
  [/\bcontacts?\b/, UserIcon, phrase("buscar", "el contacto")],
  [/\b(knowledge|kb|content)\b/, BookOpenIcon, phrase("consultar", "la información del centro")],
];
const OTHER = phrase("consultar", "datos");
const CHANGE = /\b(preview|create|update|add|move|cancel|restore|delete)\b/;
const CHANGE_TEXT = phrase("preparar", "el cambio");

const words = (tool = "") => tool.toLowerCase().replace(/[^a-z]+/g, " ");
const topic = (tool?: string) => TOPICS.find(([match]) => match.test(words(tool)));
const isChange = (step: AssistantStep) => CHANGE.test(words(step.tool));

/** Frase de cada herramienta en castellano; la app puede dar la suya con `labels.step`. */
export function assistantStepText(tool: string): AssistantStepText {
  return isChange({ tool }) ? CHANGE_TEXT : (topic(tool)?.[2] ?? OTHER);
}

/** El icono de lo que cambia (una clase, un contacto…), según el paso que lo ha preparado. */
export function changeIcon(steps: AssistantStep[] = []): Icon {
  return topic(steps.filter(isChange).pop()?.tool)?.[1] ?? PencilSimpleIcon;
}

type LineStatus = "running" | "error" | undefined;

/** Icono de estado de shadcn: gira mientras trabaja, avisa si falla y, si no, el suyo o un visto. */
export function StepIcon({ status, icon: Done = CheckCircleIcon }: { status?: LineStatus; icon?: Icon }) {
  if (status === "running") return <SpinnerIcon className="animate-spin" />;
  return status === "error" ? <WarningCircleIcon /> : <Done />;
}

export interface AssistantStepsLabels {
  /** Palabras de espera antes del primer paso: rotan cada 1,5 s. */
  thinkingWords: string[];
  step?: (tool: string) => AssistantStepText;
  /** Título mientras da los pasos. */
  working?: string;
  /** Título cuando los ha dado. */
  worked?: (steps: number) => string;
}

export const DEFAULT_ASSISTANT_STEPS_LABELS: Required<AssistantStepsLabels> = {
  thinkingWords: ["Pensando", "Reflexionando", "Consultando", "Buscando", "Repasando", "Ordenando ideas"],
  step: assistantStepText,
  working: "Buscando la respuesta",
  worked: (n) => `Ha hecho ${n} ${n === 1 ? "consulta" : "consultas"}`,
};

export interface AssistantStepsProps {
  steps?: AssistantStep[];
  /** Todavía está trabajando: el último paso es el que está dando. */
  working?: boolean;
  /** Palabra fija de la espera (Storybook). */
  word?: string;
  labels: Required<AssistantStepsLabels>;
}

/**
 * El patrón Task de shadcn: abierto mientras trabaja, se pliega al terminar y se puede volver a abrir. Preparar un
 * cambio es la tarea entera, así que le da título y no sale además como paso.
 */
export function AssistantSteps({ steps = [], working = false, word, labels: l }: AssistantStepsProps) {
  const [open, setOpen] = useState<boolean>();

  if (steps.length === 0) return working ? <Thinking words={l.thinkingWords} word={word} /> : null;

  const textOf = ({ tool = "", title }: AssistantStep): AssistantStepText =>
    title ? { running: title, done: title, error: title } : l.step(tool);

  // La misma herramienta dos veces es una sola línea, que vuelve a ponerse en marcha.
  const lines = new Map<string, { text: string; status: LineStatus; icon?: Icon }>();
  steps.forEach((step, i) => {
    if (isChange(step)) return;
    const status = step.status ?? (working && i === steps.length - 1 ? "running" : undefined);
    const text = textOf(step);
    lines.set(text.done, { text: text[status ?? "done"], status, icon: topic(step.tool)?.[1] });
  });

  const change = steps.filter(isChange).pop();
  const title = change ? textOf(change)[working ? "running" : "done"] : working ? l.working : l.worked(lines.size);
  const status = working ? "running" : undefined;
  const head = (
    <TraceLine status={status}>
      <TraceIcon><StepIcon status={status} /></TraceIcon>
      <TraceTitle>{title}</TraceTitle>
    </TraceLine>
  );

  return (
    <Trace>
      {lines.size === 0 ? head : (
        <TraceCollapsible open={open ?? working} onOpenChange={setOpen}>
          <TraceCollapsibleTrigger>{head}</TraceCollapsibleTrigger>
          <TraceCollapsibleContent>
            <Trace>
              {[...lines].map(([key, line]) => (
                <TraceLine key={key} status={line.status}>
                  <TraceIcon><StepIcon status={line.status} icon={line.icon} /></TraceIcon>
                  <TraceTitle>{line.text}</TraceTitle>
                </TraceLine>
              ))}
            </Trace>
          </TraceCollapsibleContent>
        </TraceCollapsible>
      )}
    </Trace>
  );
}

const ROTATE_MS = 1500;

/** La espera antes del primer paso. */
function Thinking({ words: all, word }: { words: string[]; word?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (word || all.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => i + 1), ROTATE_MS);
    return () => window.clearInterval(id);
  }, [word, all.length]);

  return (
    <Trace>
      <TraceLine status="running">
        <TraceIcon><StepIcon status="running" /></TraceIcon>
        <TraceTitle>{word ?? all[index % all.length]}</TraceTitle>
      </TraceLine>
    </Trace>
  );
}
