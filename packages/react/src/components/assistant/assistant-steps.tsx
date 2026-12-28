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
import { stepText, type Action, type StepText } from "../../lib/step-text";
import type { AssistantStep } from "./types";

/** Lo que se lee de un paso mientras lo da, cuando lo ha dado y si no ha podido. */
export type AssistantStepText = StepText;

/** De qué va una herramienta por las palabras de su nombre: gana la primera que coincide. */
const TOPICS: [RegExp, Icon, Action][] = [
  [/\b(free|availability)\b/, UsersIcon, { es: "mirar quién está libre", ca: "mirar qui està lliure", en: "check who is free" }],
  [/\bhours\b/, ClockIcon, { es: "comprobar las horas", ca: "comprovar les hores", en: "check the hours" }],
  [
    /\b(stats|metrics|insights|trends|breakdown|summary|overview|counts|usage|consumption)\b/, ChartLineUpIcon,
    { es: "mirar las métricas", ca: "mirar les mètriques", en: "look at the metrics" },
  ],
  [/\b(schedule|sessions?|occurrences?|class(es)?)\b/, CalendarBlankIcon, { es: "mirar las clases", ca: "mirar les classes", en: "look at the classes" }],
  [/\b(workers?|team|people)\b/, UsersIcon, { es: "mirar el equipo", ca: "mirar l’equip", en: "look at the team" }],
  [/\bconversations?\b/, ChatCircleIcon, { es: "mirar las conversaciones", ca: "mirar les converses", en: "look at the conversations" }],
  [/\bincidents?\b/, FlagIcon, { es: "mirar las incidencias", ca: "mirar les incidències", en: "look at the incidents" }],
  [/\bcontacts?\b/, UserIcon, { es: "buscar el contacto", ca: "buscar el contacte", en: "look up the contact" }],
  [
    /\b(knowledge|kb|content)\b/, BookOpenIcon,
    { es: "consultar la información del centro", ca: "consultar la informació del centre", en: "check the centre’s information" },
  ],
];
const OTHER = { es: "consultar datos", ca: "consultar dades", en: "look up the data" };
const CHANGE = /\b(preview|create|update|add|move|cancel|restore|delete)\b/;
const PREPARE_CHANGE = { es: "preparar el cambio", ca: "preparar el canvi", en: "prepare the change" };

const words = (tool = "") => tool.toLowerCase().replace(/[^a-z]+/g, " ");
const topic = (tool?: string) => TOPICS.find(([match]) => match.test(words(tool)));
const isChange = (step: AssistantStep) => CHANGE.test(words(step.tool));

/** Frase de cada herramienta en el idioma de la app, que puede dar la suya con `labels.step`. */
export function assistantStepText(tool: string): AssistantStepText {
  return stepText(isChange({ tool }) ? PREPARE_CHANGE : (topic(tool)?.[2] ?? OTHER));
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
