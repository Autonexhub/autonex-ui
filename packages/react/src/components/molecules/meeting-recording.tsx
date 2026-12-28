import { useId, useMemo, useState, type ReactNode } from "react";
import {
  ArrowSquareOutIcon,
  CaretDownIcon,
  MagnifyingGlassIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import { actionBelow } from "../../lib/action-below";
import { foldText } from "../../lib/fold";
import { cn } from "../../lib/utils";
import { Bubble, BubbleContent } from "../ui/bubble";
import { Button } from "../ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../ui/collapsible";
import { Empty, EmptyDescription } from "../ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../ui/input-group";
import { Message, MessageContent, MessageHeader } from "../ui/message";
import { Skeleton } from "../ui/skeleton";
import { DataLink } from "./data-link";
import { LoadError } from "./load-error";
import { SafeMarkdown, TaskIcon } from "./safe-markdown";
import { ServiceIcon, type ServiceName } from "./service-icon";

/**
 * Una reunión grabada (Marta › Talento › ficha del candidato › Actividad): cuándo, con quién y cuánto duró, el resumen,
 * las tareas y la transcripción, que se pide al abrirla. Textos en castellano por defecto, sustituibles por `labels`.
 */

export interface TranscriptLine {
  speaker: string | null;
  text: string;
  timestamp?: string | null;
}

export interface TranscriptLabels {
  /** La lista, para el lector de pantalla. */
  list: string;
  search: string;
  empty: string;
  noMatches: string;
  matches: (n: number) => string;
  unknownSpeaker: string;
}

export const defaultTranscriptLabels: TranscriptLabels = {
  list: "Transcripción",
  search: "Buscar en la transcripción",
  empty: "Esta grabación no tiene transcripción.",
  noMatches: "Nada coincide con la búsqueda.",
  matches: (n) => (n === 1 ? "1 intervención" : `${n} intervenciones`),
  unknownSpeaker: "Sin identificar",
};

/** Une las líneas seguidas de la misma persona en una intervención (con la hora de la primera). */
export function groupTranscript(lines: TranscriptLine[]): TranscriptLine[] {
  const out: TranscriptLine[] = [];
  for (const line of lines) {
    if (!line.text.trim()) continue;
    const last = out[out.length - 1];
    if (last && last.speaker === line.speaker) last.text = `${last.text} ${line.text.trim()}`;
    else out.push({ ...line, text: line.text.trim() });
  }
  return out;
}

/** Sin tildes ni mayúsculas, carácter a carácter: las posiciones coinciden con el texto original. */
const foldChar = (c: string) => foldText(c).slice(0, 1) || c;
const fold = (s: string) => Array.from(s, foldChar).join("");

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return text;
  const chars = Array.from(text);
  const folded = Array.from(text, foldChar);
  const wanted = Array.from(query);
  const out: ReactNode[] = [];
  let from = 0;
  for (let i = 0; i <= folded.length - wanted.length; ) {
    if (wanted.every((c, k) => folded[i + k] === c)) {
      out.push(
        chars.slice(from, i).join(""),
        <mark key={i} className="rounded-sm bg-warning-soft text-foreground">
          {chars.slice(i, i + wanted.length).join("")}
        </mark>,
      );
      i += wanted.length;
      from = i;
    } else i++;
  }
  out.push(chars.slice(from).join(""));
  return out;
}

export interface TranscriptViewProps {
  lines: TranscriptLine[];
  labels?: Partial<TranscriptLabels>;
  className?: string;
}

/** Lo que ha dicho cada persona en una reunión, con buscador. La de una llamada, con sus hallazgos, es `TranscriptEvidence`. */
export function TranscriptView({ lines, labels, className }: TranscriptViewProps) {
  const l = { ...defaultTranscriptLabels, ...labels };
  const [query, setQuery] = useState("");
  const turns = useMemo(() => groupTranscript(lines), [lines]);
  const q = fold(query.trim());
  const shown = q ? turns.filter((t) => fold(`${t.speaker ?? ""} ${t.text}`).includes(q)) : turns;

  if (!turns.length) return <p className={cn("text-sm text-muted-foreground", className)}>{l.empty}</p>;
  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <InputGroup>
        <InputGroupAddon>
          <MagnifyingGlassIcon />
        </InputGroupAddon>
        <InputGroupInput type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={l.search} aria-label={l.search} />
        <InputGroupAddon align="inline-end">
          <span role="status" className="font-normal tabular-nums">{q && l.matches(shown.length)}</span>
        </InputGroupAddon>
      </InputGroup>
      {shown.length === 0 ? (
        <Empty className="p-6">
          <EmptyDescription>{l.noMatches}</EmptyDescription>
        </Empty>
      ) : (
        // El anillo del foco va en la caja de fuera: el desvanecido de la lista lo taparía.
        <div className="-m-2 rounded-2xl p-2 has-[>ol:focus-visible]:ring-3 has-[>ol:focus-visible]:ring-ring/30">
          <ol
            tabIndex={0}
            aria-label={l.list}
            className="relative flex max-h-96 scroll-fade-y scroll-fade-6 flex-col gap-4 overflow-y-auto outline-none"
          >
            {shown.map((turn, i) => (
              <li key={i}>
                <Message>
                  <MessageContent className="gap-1">
                    <MessageHeader className="gap-2">
                      <span><Highlight text={turn.speaker ?? l.unknownSpeaker} query={q} /></span>
                      {turn.timestamp && <span className="font-normal tabular-nums">{turn.timestamp}</span>}
                    </MessageHeader>
                    <Bubble variant="ghost">
                      <BubbleContent><Highlight text={turn.text} query={q} /></BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

export interface RecordingAction {
  description: string;
  completed?: boolean;
  assignee?: string | null;
  url?: string | null;
}

export interface MeetingRecordingLabels {
  open: string;
  summary: string;
  noSummary: string;
  actions: string;
  /** Cómo está cada tarea, para el lector de pantalla. */
  done: string;
  pending: string;
  showMore: string;
  showLess: string;
  showTranscript: string;
  hideTranscript: string;
  transcriptError: string;
  retry: string;
}

export const defaultMeetingRecordingLabels: MeetingRecordingLabels = {
  open: "Abrir grabación",
  summary: "Resumen",
  noSummary: "Sin resumen todavía.",
  actions: "Tareas",
  done: "Hecha",
  pending: "Pendiente",
  showMore: "Ver más",
  showLess: "Ver menos",
  showTranscript: "Ver transcripción",
  hideTranscript: "Ocultar transcripción",
  transcriptError: "No se ha podido cargar la transcripción",
  retry: "Reintentar",
};

export interface MeetingRecordingCardProps {
  /** Con qué se grabó. Sin él, sale una cámara. */
  service?: ServiceName;
  title: string;
  /** Texto ya formateado: «lunes, 28 de diciembre, con Marcos, 48 min». */
  meta?: string | null;
  /** Resumen en markdown. */
  summary?: string | null;
  actions?: RecordingAction[] | null;
  /** Enlace a la grabación en su servicio. */
  url?: string | null;
  /** Se llama la primera vez que se abre la transcripción (y al reintentar). Sin ella no se ofrece. */
  loadTranscript?: () => Promise<TranscriptLine[]>;
  labels?: Partial<MeetingRecordingLabels>;
  transcriptLabels?: Partial<TranscriptLabels>;
  /** `sm` donde hay poco sitio o ya hay otras tarjetas: la columna de una ficha. */
  size?: "default" | "sm";
  /** El nivel de su título en la página. Los de dentro van uno por debajo. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}

/** A partir de aquí el resumen se pliega con «Ver más». */
const LONG_SUMMARY = 600;

function Section({ title, level, children }: { title: string; level: 3 | 4 | 5; children: ReactNode }) {
  const Heading = `h${level}` as const;
  return (
    <section className="flex flex-col gap-2">
      <Heading className="text-xs font-medium text-muted-foreground">{title}</Heading>
      {children}
    </section>
  );
}

function TranscriptSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      <Skeleton className="h-9 rounded-4xl" />
      {["w-full", "w-2/3"].map((width) => (
        <div key={width} className="flex flex-col gap-1.5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className={cn("h-5", width)} />
        </div>
      ))}
    </div>
  );
}

export function MeetingRecordingCard({
  service, title, meta, summary, actions, url, loadTranscript, labels, transcriptLabels, size = "default", headingLevel = 4, className,
}: MeetingRecordingCardProps) {
  const l = { ...defaultMeetingRecordingLabels, ...labels };
  const Heading = `h${headingLevel}` as const;
  const level = (headingLevel + 1) as 3 | 4 | 5;
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptLine[] | null>(null);
  const [failed, setFailed] = useState(false);
  const long = (summary?.length ?? 0) > LONG_SUMMARY;

  const load = async () => {
    if (!loadTranscript) return;
    setFailed(false);
    try {
      setTranscript(await loadTranscript());
    } catch {
      setFailed(true);
    }
  };

  return (
    <Card size={size} className={className}>
      <CardHeader>
        <div className={cn("col-start-1 flex", size === "sm" ? "gap-2" : "gap-3.5")}>
          <ServiceIcon service={service} size={size} className="mt-0.5">
            <VideoCameraIcon />
          </ServiceIcon>
          <div className={cn("flex min-w-0 flex-col justify-center", size === "sm" ? "gap-0.5" : "gap-1.5")}>
            <CardTitle>
              <Heading className="wrap-anywhere">{title}</Heading>
            </CardTitle>
            {meta && <CardDescription>{meta}</CardDescription>}
          </div>
        </div>
        {url && (
          <CardAction className={actionBelow}>
            <Button asChild size="sm" variant="outline">
              <a href={url} target="_blank" rel="noopener noreferrer">
                {l.open}
                <ArrowSquareOutIcon data-icon="inline-end" />
              </a>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className={cn("flex flex-col", size === "sm" ? "gap-4" : "gap-6")}>
        <Section title={l.summary} level={level}>
          {summary ? (
            <>
              <div id={`${id}-summary`} className={cn(long && !expanded && "max-h-48 overflow-hidden mask-b-from-70%")}>
                <SafeMarkdown text={summary} labels={{ done: l.done, pending: l.pending }} />
              </div>
              {long && (
                <Button variant="ghost" size="sm" className="self-start" aria-expanded={expanded} aria-controls={`${id}-summary`} onClick={() => setExpanded(!expanded)}>
                  {expanded ? l.showLess : l.showMore}
                  <CaretDownIcon data-icon="inline-end" className={cn("transition-transform", expanded && "rotate-180")} />
                </Button>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">{l.noSummary}</p>
          )}
        </Section>
        {!!actions?.length && (
          <Section title={l.actions} level={level}>
            <ul className="flex flex-col gap-2">
              {actions.map((action, i) => (
                <li key={i} className="flex items-start gap-2">
                  <TaskIcon done={!!action.completed} labels={l} className="mt-0.5" />
                  <span className="flex min-w-0 flex-wrap gap-x-2 wrap-anywhere">
                    {action.url && /^https?:\/\//i.test(action.url) ? (
                      <DataLink href={action.url} target="_blank" rel="noopener noreferrer">
                        {action.description}
                      </DataLink>
                    ) : (
                      <span>{action.description}</span>
                    )}
                    {action.assignee && <span className="text-muted-foreground">{action.assignee}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}
        {loadTranscript && (
          <Collapsible
            open={open}
            onOpenChange={(next) => {
              if (next && !transcript) void load();
              setOpen(next);
            }}
            className="flex flex-col gap-4"
          >
            <CollapsibleTrigger asChild>
              <Button variant="outline" size="sm" className="self-start">
                {open ? l.hideTranscript : l.showTranscript}
                <CaretDownIcon data-icon="inline-end" className={cn("transition-transform", open && "rotate-180")} />
              </Button>
            </CollapsibleTrigger>
            <CollapsibleContent>
              {failed ? (
                <LoadError title={l.transcriptError} onRetry={() => void load()} labels={{ retry: l.retry }} />
              ) : transcript ? (
                <TranscriptView lines={transcript} labels={transcriptLabels} />
              ) : (
                <TranscriptSkeleton />
              )}
            </CollapsibleContent>
          </Collapsible>
        )}
      </CardContent>
    </Card>
  );
}

/** La misma tarjeta mientras carga. */
export function MeetingRecordingCardSkeleton({ size = "default" }: Pick<MeetingRecordingCardProps, "size">) {
  return (
    <Card size={size} aria-busy="true">
      <CardHeader>
        <div className={cn("flex", size === "sm" ? "gap-2" : "gap-3.5")}>
          <Skeleton className={cn("mt-0.5", size === "sm" ? "size-5 rounded-md" : "size-10 rounded-xl")} />
          <div className={cn("flex flex-1 flex-col", size === "sm" ? "gap-0.5" : "gap-1.5")}>
            <Skeleton className="h-6 w-1/2" />
            <Skeleton className="h-5 w-1/3" />
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
      </CardContent>
    </Card>
  );
}
