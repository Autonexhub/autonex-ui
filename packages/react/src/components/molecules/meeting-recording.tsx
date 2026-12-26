import * as React from 'react';
import { ArrowSquareOut, CaretDown, CheckCircle, Circle, MagnifyingGlass, VideoCamera } from '@phosphor-icons/react';
import { cn } from '../../lib/utils';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Skeleton } from '../ui/skeleton';
import { SafeMarkdown } from './safe-markdown';

/**
 * Una reunión grabada (Marta › Talento › ficha del candidato › Actividad): cuándo, con quién y cuánto duró, el resumen,
 * las tareas y la transcripción, que se pide al abrirla. Textos en castellano por defecto, sustituibles por `labels`.
 */

export interface TranscriptLine { speaker: string | null; text: string; timestamp?: string | null }

export interface TranscriptLabels { search: string; empty: string; noMatches: string; matches: (n: number) => string; unknownSpeaker: string }
export const defaultTranscriptLabels: TranscriptLabels = {
  search: 'Buscar en la transcripción',
  empty: 'Esta grabación no tiene transcripción.',
  noMatches: 'Nada coincide con la búsqueda.',
  matches: (n) => (n === 1 ? '1 intervención' : `${n} intervenciones`),
  unknownSpeaker: 'Sin identificar',
};

/** Une las líneas seguidas de la misma persona en una intervención (con la hora de la primera). */
export function groupTranscript(lines: TranscriptLine[]): TranscriptLine[] {
  const out: TranscriptLine[] = [];
  for (const l of lines) {
    if (!l.text.trim()) continue;
    const last = out[out.length - 1];
    if (last && last.speaker === l.speaker) last.text = `${last.text} ${l.text.trim()}`;
    else out.push({ ...l, text: l.text.trim() });
  }
  return out;
}

/** Sin tildes ni mayúsculas, carácter a carácter: las posiciones coinciden con el texto original. */
const foldChar = (c: string) => c.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().slice(0, 1) || c;
const fold = (s: string) => Array.from(s, foldChar).join('');

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const chars = Array.from(text), folded = Array.from(text, foldChar), q = Array.from(query);
  const out: React.ReactNode[] = [];
  let from = 0;
  for (let i = 0; i <= folded.length - q.length;) {
    if (q.every((c, k) => folded[i + k] === c)) {
      out.push(chars.slice(from, i).join(''), <mark key={i} className="rounded-sm bg-warning-soft text-foreground">{chars.slice(i, i + q.length).join('')}</mark>);
      i += q.length;
      from = i;
    } else i++;
  }
  out.push(chars.slice(from).join(''));
  return <>{out}</>;
}

export function TranscriptView({ lines, labels, className }: { lines: TranscriptLine[]; labels?: Partial<TranscriptLabels>; className?: string }) {
  const l = { ...defaultTranscriptLabels, ...labels };
  const [query, setQuery] = React.useState('');
  const turns = React.useMemo(() => groupTranscript(lines), [lines]);
  const q = fold(query.trim());
  const shown = q ? turns.filter((t) => fold(`${t.speaker ?? ''} ${t.text}`).includes(q)) : turns;
  if (!turns.length) return <p className={cn('text-sm text-muted-foreground', className)}>{l.empty}</p>;
  return (
    <div data-slot="transcript-view" className={cn('space-y-2', className)}>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <MagnifyingGlass aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={l.search} aria-label={l.search} className="pl-8" />
        </div>
        {q && <span role="status" className="shrink-0 text-xs text-muted-foreground">{l.matches(shown.length)}</span>}
      </div>
      {shown.length === 0 ? <p className="py-4 text-center text-sm text-muted-foreground">{l.noMatches}</p> : (
        <ol tabIndex={0} aria-label={l.search} className="max-h-96 space-y-3 overflow-y-auto rounded-md border p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {shown.map((t, i) => (
            <li key={i} className="text-sm">
              <div className="flex items-baseline gap-2">
                <span className="font-medium text-foreground"><Highlight text={t.speaker ?? l.unknownSpeaker} query={q} /></span>
                {t.timestamp && <span className="text-xs tabular-nums text-muted-foreground">{t.timestamp}</span>}
              </div>
              <p className="mt-0.5 break-words text-foreground"><Highlight text={t.text} query={q} /></p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export interface RecordingAction { description: string; completed?: boolean; assignee?: string | null; url?: string | null }

export interface MeetingRecordingLabels {
  open: string; summary: string; noSummary: string; actions: string; showMore: string; showLess: string;
  showTranscript: string; hideTranscript: string; transcriptError: string; retry: string;
}
export const defaultMeetingRecordingLabels: MeetingRecordingLabels = {
  open: 'Abrir grabación',
  summary: 'Resumen',
  noSummary: 'Sin resumen todavía.',
  actions: 'Tareas',
  showMore: 'Ver más',
  showLess: 'Ver menos',
  showTranscript: 'Ver transcripción',
  hideTranscript: 'Ocultar transcripción',
  transcriptError: 'No se pudo cargar la transcripción.',
  retry: 'Reintentar',
};

export interface MeetingRecordingCardProps {
  title: string;
  /** Texto ya formateado: «lunes, 28 de diciembre · Marcos · 48 min». */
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
  className?: string;
}

/** A partir de aquí el resumen se pliega con «Ver más». */
const LONG_SUMMARY = 600;

export function MeetingRecordingCard({ title, meta, summary, actions, url, loadTranscript, labels, transcriptLabels, className }: MeetingRecordingCardProps) {
  const l = { ...defaultMeetingRecordingLabels, ...labels };
  const id = React.useId();
  const [expanded, setExpanded] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [transcript, setTranscript] = React.useState<TranscriptLine[] | null>(null);
  const [failed, setFailed] = React.useState(false);
  const long = (summary?.length ?? 0) > LONG_SUMMARY;

  const load = async () => {
    if (!loadTranscript) return;
    setFailed(false);
    try { setTranscript(await loadTranscript()); } catch { setFailed(true); }
  };
  const toggle = () => {
    if (!open && !transcript) void load();
    setOpen(!open);
  };

  return (
    <article data-slot="meeting-recording-card" className={cn('rounded-lg border bg-card', className)}>
      <header className="flex flex-wrap items-start gap-3 border-b p-4">
        <VideoCamera aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
        <div className="min-w-0 flex-1 basis-48">
          <h4 className="break-words text-sm font-medium text-foreground">{title}</h4>
          {meta && <p className="mt-0.5 text-xs text-muted-foreground">{meta}</p>}
        </div>
        {url && (
          <Button asChild size="sm" variant="outline">
            <a href={url} target="_blank" rel="noopener noreferrer">{l.open}<ArrowSquareOut className="size-4" /></a>
          </Button>
        )}
      </header>
      <div className="space-y-4 p-4">
        <section>
          <h5 className="mb-1.5 text-xs font-medium text-muted-foreground">{l.summary}</h5>
          {summary ? (
            <>
              <div id={`${id}-summary`} className={cn(long && !expanded && 'max-h-48 overflow-hidden [mask-image:linear-gradient(to_bottom,black_70%,transparent)]')}>
                <SafeMarkdown text={summary} />
              </div>
              {long && (
                <Button type="button" variant="link" size="sm" className="mt-1 h-auto px-0" aria-expanded={expanded} aria-controls={`${id}-summary`} onClick={() => setExpanded(!expanded)}>
                  {expanded ? l.showLess : l.showMore}
                </Button>
              )}
            </>
          ) : <p className="text-sm text-muted-foreground">{l.noSummary}</p>}
        </section>
        {!!actions?.length && (
          <section>
            <h5 className="mb-1.5 text-xs font-medium text-muted-foreground">{l.actions}</h5>
            <ul className="space-y-1.5">
              {actions.map((a, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  {a.completed ? <CheckCircle aria-hidden="true" weight="fill" className="mt-0.5 size-4 shrink-0 text-success" />
                    : <Circle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
                  <span className="min-w-0 break-words">
                    {a.url && /^https?:\/\//i.test(a.url) ? <a href={a.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{a.description}</a> : a.description}
                    {a.assignee && <span className="text-muted-foreground"> · {a.assignee}</span>}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {loadTranscript && (
          <section>
            <Button type="button" variant="ghost" size="sm" className="-ml-2" aria-expanded={open} aria-controls={`${id}-transcript`} onClick={toggle}>
              <CaretDown className={cn('size-4 transition-transform', open && 'rotate-180')} />{open ? l.hideTranscript : l.showTranscript}
            </Button>
            <div id={`${id}-transcript`} className="mt-2" hidden={!open}>
              {failed ? (
                <div className="flex items-center gap-3 text-sm text-destructive">
                  {l.transcriptError}<Button type="button" size="sm" variant="outline" onClick={() => void load()}>{l.retry}</Button>
                </div>
              ) : transcript ? <TranscriptView lines={transcript} labels={transcriptLabels} />
                : <div className="space-y-2"><Skeleton className="h-9 w-full" /><Skeleton className="h-4 w-1/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div>}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}

export function MeetingRecordingCardSkeleton() {
  return (
    <div data-slot="meeting-recording-card-skeleton" className="space-y-3 rounded-lg border bg-card p-4">
      <Skeleton className="h-4 w-1/2" /><Skeleton className="h-3 w-1/3" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" />
    </div>
  );
}
