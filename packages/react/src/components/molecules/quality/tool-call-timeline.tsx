import { CheckCircleIcon, WarningCircleIcon } from "@phosphor-icons/react";
import { Badge } from "../../ui/badge";
import { CodeBlock, CodeBlockContent, CodeBlockHeader, CodeBlockTitle } from "../../ui/code-block";
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "../../ui/trace";
import { formatNumber } from "../../../lib/format";
import { isVerb, stepText, type Action } from "../../../lib/step-text";
import { getLanguage } from "../../../lib/locale";
import { cn } from "../../../lib/utils";
import { MomentButton } from "./evidence";
import { RAP_TEXTS, rapTexts } from "./texts";

export interface ToolCallItem {
  name: string;
  /** Segundo de la llamada. */
  tOffsetS?: number | null;
  durationMs?: number | null;
  error?: boolean | string | null;
  input?: unknown;
  output?: unknown;
  /** Lo que devuelve la API: «failed», «error» y «timeout» cuentan como fallo. */
  status?: string | null;
}

const FREE_SLOTS = { es: "mirar los huecos libres", ca: "mirar les hores lliures", en: "check the free slots" };
const BOOK = { es: "reservar", ca: "reservar", en: "book" };
const CANCEL = { es: "cancelar la reserva", ca: "cancel·lar la reserva", en: "cancel the booking" };

/** Lo que hacen las herramientas con nombre en inglés o en siglas. */
const ACTIONS: [RegExp, Action][] = [
  [/\b(kb|knowledge)\b/, { es: "consultar la información del centro", ca: "consultar la informació del centre", en: "check the centre’s information" }],
  [/\btransfer\b/, { es: "pasar la llamada", ca: "passar la trucada", en: "transfer the call" }],
  [/\bend call\b/, { es: "terminar la llamada", ca: "acabar la trucada", en: "end the call" }],
  [/\blanguage detection\b/, { es: "detectar el idioma", ca: "detectar l’idioma", en: "detect the language" }],
  [/\bwhatsapp\b/, { es: "enviar un WhatsApp", ca: "enviar un WhatsApp", en: "send a WhatsApp message" }],
  [/^avisar\b/, { es: "avisar al equipo", ca: "avisar l’equip", en: "let the team know" }],
  [/\b(availability|slots)\b/, FREE_SLOTS],
  [/\b(create|make|add) (booking|reservation|appointment)\b|^book\b/, BOOK],
  [/\bcancel (booking|reservation|appointment)\b/, CANCEL],
];

/** Las que tienen el nombre en español: en español se leen de él y, en los demás idiomas, así. */
const FROM_SPANISH: [RegExp, Omit<Action, "es">][] = [
  [/\b(disponibilidad|huecos?)\b/, FREE_SLOTS],
  [/^(reservar|agendar)\b|^crear (reserva|cita)\b/, BOOK],
  [/^(cancelar|anular|eliminar) (reserva|cita|clase)\b/, CANCEL],
  [/^(modificar|cambiar|reprogramar|reagendar) (reserva|cita|clase)\b/, { ca: "canviar la reserva", en: "change the booking" }],
  [/^consultar horarios?\b/, { ca: "consultar els horaris", en: "check the timetable" }],
  [/^consultar (precios?|tarifas?)\b/, { ca: "consultar els preus", en: "check the prices" }],
  [/^consultar (actividades|clases|cursos)\b/, { ca: "consultar les classes", en: "check the classes" }],
  [/^consultar web\b/, { ca: "consultar la web", en: "check the website" }],
  [/^(enviar|dejar) nota\b/, { ca: "deixar una nota a l’equip", en: "leave a note for the team" }],
  [/^enviar (correo|email)\b/, { ca: "enviar un correu", en: "send an email" }],
  [/^notificar\b/, { ca: "avisar l’equip", en: "let the team know" }],
  [/^(buscar|identificar) (contacto|cliente|socio|paciente|llamante)\b/, { ca: "buscar el contacte", en: "look up the contact" }],
];

/**
 * Lo que ha hecho el agente, por el nombre técnico de la herramienta y en el idioma de la app: «create_booking» → «Ha
 * reservado»; si ha fallado, «Ha intentado reservar». De la que no conoce dice cuál ha usado.
 */
export function toolStepText(name: string, failed = false): string {
  const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  const known = ([match]: [RegExp, unknown]) => match.test(words);
  const unknown = { es: `usar «${words}»`, ca: `fer servir «${words}»`, en: `use “${words}”` };
  const action =
    ACTIONS.find(known)?.[1] ??
    (getLanguage() !== "es" ? FROM_SPANISH.find(known)?.[1] : isVerb(words.split(" ")[0]!) && { es: words });
  const { done, tried } = stepText({ ...unknown, ...action });
  return failed ? tried : done;
}

export interface ToolCallTimelineLabels {
  /** Qué ha hecho el agente, a partir del nombre técnico de la herramienta. */
  step: (name: string, failed: boolean) => string;
  timeout: string;
  failed: string;
  error: string;
  input: string;
  output: string;
  goTo?: string;
}

export const DEFAULT_TOOL_CALL_TIMELINE_LABELS: ToolCallTimelineLabels = { ...RAP_TEXTS.es.tools, step: toolStepText };

export interface ToolCallTimelineProps {
  calls: ToolCallItem[];
  onSeek?: (seconds: number) => void;
  emptyLabel?: string;
  labels?: Partial<ToolCallTimelineLabels>;
  className?: string;
}

const MAX_LENGTH = 2000;

/** Un dato técnico para leerlo: el JSON con sangría y, si es muy largo, cortado. */
function readable(value: unknown): string {
  let text: string;
  try {
    text = JSON.stringify(typeof value === "string" ? JSON.parse(value) : value, null, 2) ?? String(value);
  } catch {
    text = String(value);
  }
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}

/** Lo que ha hecho el agente durante la llamada, paso a paso. Al abrir uno, la herramienta, lo que envió y lo que recibió. */
export function ToolCallTimeline({ calls, onSeek, emptyLabel = rapTexts().noTools, labels, className }: ToolCallTimelineProps) {
  const l: ToolCallTimelineLabels = { ...rapTexts().tools, step: toolStepText, ...labels };
  if (!calls.length) return <p className={cn("text-sm text-muted-foreground", className)}>{emptyLabel}</p>;

  return (
    <Trace className={className}>
      {calls.map(({ name, tOffsetS, durationMs, error, status, input, output }, i) => {
        const failed = !!error || /^(failed|error|timeout)$/i.test(status ?? "");
        const timeout = /time(d )?-?out/i.test(`${error} ${status}`);
        const details = [
          { title: l.error, value: typeof error === "string" ? error : null, variant: "destructive" as const },
          { title: l.input, value: input },
          { title: l.output, value: output },
        ].filter(({ value }) => value != null && value !== "");

        return (
          <TraceCollapsible key={i}>
            <div className="flex items-center gap-2">
              <TraceCollapsibleTrigger>
                <TraceLine>
                  <TraceIcon>{failed ? <WarningCircleIcon /> : <CheckCircleIcon />}</TraceIcon>
                  <TraceTitle>{l.step(name, failed)}</TraceTitle>
                  {failed && <Badge variant="destructive">{timeout ? l.timeout : l.failed}</Badge>}
                  {durationMs != null && <TraceDescription>{formatNumber(Number(durationMs) / 1000)} s</TraceDescription>}
                </TraceLine>
              </TraceCollapsibleTrigger>
              {tOffsetS != null && (
                <MomentButton className="ml-auto" tOffsetS={tOffsetS} goToLabel={l.goTo} onSeek={onSeek && (() => onSeek(Number(tOffsetS)))} />
              )}
            </div>
            <TraceCollapsibleContent className="flex flex-col gap-2">
              <code className="text-xs">{name}</code>
              {details.map(({ title, value, variant }) => (
                <CodeBlock key={title} size="sm" variant={variant}>
                  <CodeBlockHeader>
                    <CodeBlockTitle>{title}</CodeBlockTitle>
                  </CodeBlockHeader>
                  <CodeBlockContent wrap className="max-h-64">
                    {readable(value)}
                  </CodeBlockContent>
                </CodeBlock>
              ))}
            </TraceCollapsibleContent>
          </TraceCollapsible>
        );
      })}
    </Trace>
  );
}
