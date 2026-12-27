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
import { PARTICIPLES, stepText } from "../../../lib/step-text";
import { cn } from "../../../lib/utils";
import { MomentButton } from "./evidence";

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

/** Lo que hacen las herramientas con nombre en inglés o en siglas. Las demás se leen de su propio nombre. */
const ACTIONS: [RegExp, string][] = [
  [/\b(kb|knowledge)\b/, "consultar la información del centro"],
  [/\btransfer\b/, "pasar la llamada"],
  [/\bend call\b/, "terminar la llamada"],
  [/\blanguage detection\b/, "detectar el idioma"],
  [/\bwhatsapp\b/, "enviar un WhatsApp"],
  [/^avisar\b/, "avisar al equipo"],
  [/\b(availability|slots)\b/, "mirar los huecos libres"],
  [/\b(create|make|add) (booking|reservation|appointment)\b|^book\b/, "reservar"],
  [/\bcancel (booking|reservation|appointment)\b/, "cancelar la reserva"],
];

/** «create_booking» → «Ha reservado»; si falla, «Ha intentado reservar». */
function toolStep(name: string, failed: boolean): string {
  const words = name.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
  const verb = words.split(" ")[0]!;
  const action =
    ACTIONS.find(([match]) => match.test(words))?.[1] ?? (/[ai]r$/.test(verb) || verb in PARTICIPLES ? words : `usar «${words}»`);
  return failed ? `Ha intentado ${action}` : stepText(action).done;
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

export const DEFAULT_TOOL_CALL_TIMELINE_LABELS: ToolCallTimelineLabels = {
  step: toolStep,
  timeout: "No ha respondido",
  failed: "Ha fallado",
  error: "Error",
  input: "Entrada",
  output: "Salida",
};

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
export function ToolCallTimeline({ calls, onSeek, emptyLabel = "No ha usado ninguna herramienta", labels, className }: ToolCallTimelineProps) {
  const l = { ...DEFAULT_TOOL_CALL_TIMELINE_LABELS, ...labels };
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
