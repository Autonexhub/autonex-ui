import { useMemo } from 'react';
import { es } from 'date-fns/locale';
import { ArrowLeft, Calendar as CalendarIcon, CheckCircle, Clock, Globe, VideoCamera, WarningCircle } from '@phosphor-icons/react';
import { Alert, AlertDescription } from '../ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Field, FieldLabel } from '../ui/field';
import { Input } from '../ui/input';
import { Skeleton } from '../ui/skeleton';
import { Textarea } from '../ui/textarea';
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';
import { cn } from '../../lib/utils';
import { dateLong, endTime, fromDateKey, googleCalendarUrl, guestTime, toDateKey, tzCity, wallToInstant } from '../../lib/booking-time';

/**
 * Piezas de una página de reserva (Marta /agendar/:ref): progreso, cabecera del anfitrión y los pasos
 * Fecha → Hora → Tus datos → Confirmada. Solo presentación: el estado y la API los lleva la app.
 * Las horas son hora de pared del anfitrión ('YYYY-MM-DD', 'HH:mm'); ver lib/booking-time.
 * Los textos llegan por `labels` (el paquete no depende de i18n); por defecto, en castellano.
 */

export type BookingStepKey = 'date' | 'time' | 'details' | 'done';
const STEPS: BookingStepKey[] = ['date', 'time', 'details', 'done'];
const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join('');

export interface BookingHost {
  id: number | string;
  display_name: string;
  title?: string | null;
  avatar_url?: string | null;
  duration_minutes: number;
  timezone: string;
}
export interface BookingDay { date: string; slots_count?: number }
export interface BookingDetails { name: string; email: string; phone: string; notes: string }
export interface BookingResult {
  meeting: { scheduled_at: string; duration_minutes: number; timezone: string; host_name: string; google_meet_link?: string | null };
  manage_url?: string | null;
}

export interface BookingLabels {
  steps: Record<BookingStepKey, string>;
  minutes: (count: number) => string;
  videoCall: string;
  meeting: string;
  meetingFor: (position: string) => string;
  hostTimezone: (city: string) => string;
  chooseHost: string;
  chooseDate: string;
  noDatesTitle: string;
  noDatesDescription: string;
  chooseTime: string;
  noTimes: string;
  changeDate: string;
  yourTimeHint: (city: string) => string;
  detailsTitle: string;
  name: string;
  email: string;
  phone: string;
  notes: string;
  submit: string;
  submitting: string;
  changeTime: string;
  privacy: string;
  doneTitle: string;
  doneDescription: (email: string) => string;
  join: string;
  noMeet: (host: string) => string;
  addGoogle: string;
  manage: string;
  /** Título del evento de «Añadir a Google Calendar». */
  calendarTitle: (host: string, position?: string | null) => string;
}

export const defaultBookingLabels: BookingLabels = {
  steps: { date: 'Fecha', time: 'Hora', details: 'Tus datos', done: 'Confirmada' },
  minutes: (n) => `${n} min`,
  videoCall: 'Videollamada',
  meeting: 'Reunión',
  meetingFor: (p) => `Reunión · ${p}`,
  hostTimezone: (c) => `Horas en hora de ${c}`,
  chooseHost: '¿Con quién quieres la reunión?',
  chooseDate: 'Elige un día',
  noDatesTitle: 'No hay horas libres',
  noDatesDescription: 'No quedan horas libres en las próximas semanas. Escribe a quien te envió el enlace.',
  chooseTime: 'Elige una hora',
  noTimes: 'Ese día ya no quedan horas libres. Elige otro día.',
  changeDate: 'Cambiar día',
  yourTimeHint: (c) => `Debajo de cada hora, la hora en tu zona (${c}); ±1 = otro día.`,
  detailsTitle: 'Tus datos',
  name: 'Nombre y apellidos',
  email: 'Email',
  phone: 'Teléfono (opcional)',
  notes: 'Algo que quieras contar (opcional)',
  submit: 'Confirmar reunión',
  submitting: 'Reservando…',
  changeTime: 'Cambiar hora',
  privacy: 'Usaremos estos datos solo para esta reunión.',
  doneTitle: '¡Reunión confirmada!',
  doneDescription: (e) => `Te hemos enviado un email a ${e} con los detalles y el evento para tu calendario.`,
  join: 'Unirse a la videollamada',
  noMeet: (h) => `${h} te enviará el enlace de la videollamada antes de la reunión.`,
  addGoogle: 'Añadir a Google Calendar',
  manage: 'Cambiar o cancelar',
  calendarTitle: (h, p) => `Reunión con ${h}${p ? ` · ${p}` : ''}`,
};

const useLabels = (labels?: Partial<BookingLabels>): BookingLabels =>
  ({ ...defaultBookingLabels, ...labels, steps: { ...defaultBookingLabels.steps, ...labels?.steps } });

export function BookingProgress({ step, labels }: { step: BookingStepKey; labels?: Partial<BookingLabels> }) {
  const l = useLabels(labels);
  const at = STEPS.indexOf(step);
  return (
    <ol className="flex items-center gap-2" aria-label={l.steps[step]}>
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2">
          <span
            aria-current={i === at ? 'step' : undefined}
            className={cn(
              'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
              i < at && 'bg-primary text-primary-foreground',
              i === at && 'border-2 border-primary text-primary',
              i > at && 'border border-border text-muted-foreground',
            )}
          >
            {i < at ? <CheckCircle className="h-4 w-4" weight="bold" /> : i + 1}
          </span>
          <span className={cn('hidden text-xs sm:inline', i === at ? 'font-medium text-foreground' : 'text-muted-foreground')}>{l.steps[s]}</span>
          {i < STEPS.length - 1 && <span className="h-px flex-1 bg-border" />}
        </li>
      ))}
    </ol>
  );
}

export function BookingHeader({ host, positionTitle, labels }: { host: BookingHost; positionTitle?: string | null; labels?: Partial<BookingLabels> }) {
  const l = useLabels(labels);
  return (
    <div className="flex items-start gap-3">
      <Avatar className="h-12 w-12">
        {host.avatar_url && <AvatarImage src={host.avatar_url} alt={host.display_name} />}
        <AvatarFallback>{initials(host.display_name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 space-y-1">
        <p className="text-xs text-muted-foreground">{positionTitle ? l.meetingFor(positionTitle) : l.meeting}</p>
        <h1 className="text-lg font-semibold leading-tight">{host.display_name}</h1>
        {host.title && <p className="text-sm text-muted-foreground">{host.title}</p>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{l.minutes(host.duration_minutes)}</span>
          <span className="inline-flex items-center gap-1"><VideoCamera className="h-3.5 w-3.5" />{l.videoCall}</span>
          <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" />{l.hostTimezone(tzCity(host.timezone))}</span>
        </div>
      </div>
    </div>
  );
}

export function BookingHostStep<H extends BookingHost>({ hosts, onSelect, labels }: { hosts: H[]; onSelect: (h: H) => void; labels?: Partial<BookingLabels> }) {
  const l = useLabels(labels);
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium">{l.chooseHost}</h2>
      <ul className="space-y-2">
        {hosts.map((h) => (
          <li key={h.id}>
            <button
              type="button"
              onClick={() => onSelect(h)}
              className="flex w-full items-center gap-3 rounded-lg border border-border bg-card p-3 text-left hover:bg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Avatar className="h-10 w-10">
                {h.avatar_url && <AvatarImage src={h.avatar_url} alt={h.display_name} />}
                <AvatarFallback>{initials(h.display_name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{h.display_name}</span>
                {h.title && <span className="block text-xs text-muted-foreground">{h.title}</span>}
              </span>
              <span className="ml-auto text-xs text-muted-foreground">{l.minutes(h.duration_minutes)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BookingDateStep({ days, loading, selected, onSelect, labels }: {
  days: BookingDay[]; loading: boolean; selected: string | null; onSelect: (date: string) => void; labels?: Partial<BookingLabels>;
}) {
  const l = useLabels(labels);
  const free = useMemo(() => new Set(days.map((d) => d.date)), [days]);
  if (loading) return <Skeleton className="mx-auto h-[300px] w-full max-w-[320px] rounded-lg" />;
  if (!days.length) return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon"><CalendarIcon /></EmptyMedia>
        <EmptyTitle>{l.noDatesTitle}</EmptyTitle>
        <EmptyDescription>{l.noDatesDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
  const first = fromDateKey(days[0]!.date);
  const last = fromDateKey(days[days.length - 1]!.date);
  return (
    <div className="space-y-3">
      <h2 className="text-sm font-medium">{l.chooseDate}</h2>
      <div className="flex justify-center">
        <Calendar
          mode="single"
          locale={es}
          weekStartsOn={1}
          defaultMonth={selected ? fromDateKey(selected) : first}
          startMonth={first}
          endMonth={last}
          selected={selected ? fromDateKey(selected) : undefined}
          disabled={(day: Date) => !free.has(toDateKey(day))}
          onSelect={(d?: Date) => { if (d) onSelect(toDateKey(d)); }}
        />
      </div>
    </div>
  );
}

export function BookingTimeStep({ date, slots, loading, selected, hostTz, guestTz, durationMinutes, onSelect, onBack, labels }: {
  date: string; slots: string[]; loading: boolean; selected: string | null; hostTz: string; guestTz: string;
  /** With it, each time reads «10:00–11:00»: start times come every 30 min, so a 1 h meeting shows it takes the hour. */
  durationMinutes?: number;
  onSelect: (time: string) => void; onBack: () => void; labels?: Partial<BookingLabels>;
}) {
  const ranged = !!durationMinutes && durationMinutes > 0;
  const cols = ranged ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-3 sm:grid-cols-4';
  const l = useLabels(labels);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium first-letter:uppercase">{dateLong(date)}</h2>
        <Button type="button" variant="ghost" size="sm" onClick={onBack}><ArrowLeft className="mr-1 h-4 w-4" />{l.changeDate}</Button>
      </div>
      {loading ? (
        <div className={cn('grid gap-2', cols)}>{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-10 rounded-md" />)}</div>
      ) : !slots.length ? (
        <p className="text-sm text-muted-foreground">{l.noTimes}</p>
      ) : (
        <div className={cn('grid gap-2', cols)} role="listbox" aria-label={l.chooseTime}>
          {slots.map((s) => {
            const theirs = guestTime(date, s, hostTz, guestTz);
            return (
              <Button
                key={s}
                type="button"
                role="option"
                aria-selected={selected === s}
                variant={selected === s ? 'default' : 'outline'}
                className="h-auto flex-col py-2"
                onClick={() => onSelect(s)}
              >
                <span className="text-sm font-medium tabular-nums">{s}{ranged && `–${endTime(date, s, durationMinutes!, hostTz)}`}</span>
                {theirs && (
                  <span className="text-[11px] tabular-nums opacity-80">
                    {theirs.time}{ranged && `–${endTime(date, s, durationMinutes!, hostTz, guestTz)}`}
                    {theirs.dayShift ? (theirs.dayShift < 0 ? ' −1' : ' +1') : ''}
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      )}
      {!loading && slots.length > 0 && guestTime(date, slots[0]!, hostTz, guestTz) && (
        <p className="text-xs text-muted-foreground">{l.yourTimeHint(tzCity(guestTz))}</p>
      )}
    </div>
  );
}

export function BookingDetailsStep({ value, onChange, onSubmit, onBack, submitting, error, summary, emailLocked, labels }: {
  value: BookingDetails; onChange: (v: BookingDetails) => void; onSubmit: () => void; onBack: () => void;
  submitting: boolean; error: string | null; summary: string; emailLocked?: boolean; labels?: Partial<BookingLabels>;
}) {
  const l = useLabels(labels);
  const set = (k: keyof BookingDetails) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }} noValidate>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{l.detailsTitle}</h2>
        <Button type="button" variant="ghost" size="sm" onClick={onBack} disabled={submitting}><ArrowLeft className="mr-1 h-4 w-4" />{l.changeTime}</Button>
      </div>
      <p className="rounded-md bg-muted px-3 py-2 text-sm font-medium first-letter:uppercase">{summary}</p>
      {error && (
        <Alert variant="destructive">
          <WarningCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Field>
        <FieldLabel htmlFor="bk-name">{l.name}</FieldLabel>
        <Input id="bk-name" autoComplete="name" required value={value.name} onChange={set('name')} />
      </Field>
      <Field>
        <FieldLabel htmlFor="bk-email">{l.email}</FieldLabel>
        <Input id="bk-email" type="email" autoComplete="email" required value={value.email} onChange={set('email')} readOnly={emailLocked} />
      </Field>
      <Field>
        <FieldLabel htmlFor="bk-phone">{l.phone}</FieldLabel>
        <Input id="bk-phone" type="tel" autoComplete="tel" value={value.phone} onChange={set('phone')} />
      </Field>
      <Field>
        <FieldLabel htmlFor="bk-notes">{l.notes}</FieldLabel>
        <Textarea id="bk-notes" rows={3} maxLength={2000} value={value.notes} onChange={set('notes')} />
      </Field>
      <Button type="submit" className="w-full" disabled={submitting}>{submitting ? l.submitting : l.submit}</Button>
      <p className="text-center text-xs text-muted-foreground">{l.privacy}</p>
    </form>
  );
}

export function BookingConfirmation({ result, email, positionTitle, labels }: {
  result: BookingResult; email: string; positionTitle?: string | null; labels?: Partial<BookingLabels>;
}) {
  const l = useLabels(labels);
  const m = result.meeting;
  const [date, time] = [m.scheduled_at.slice(0, 10), m.scheduled_at.slice(11, 16)];
  const start = wallToInstant(date, time, m.timezone);
  return (
    <div className="space-y-4 text-center">
      <CheckCircle className="mx-auto h-12 w-12 text-primary" weight="fill" />
      <div className="space-y-1">
        <h2 className="text-lg font-semibold">{l.doneTitle}</h2>
        <p className="text-sm font-medium first-letter:uppercase">{dateLong(date, true)} · {time} ({tzCity(m.timezone)})</p>
        <p className="text-sm text-muted-foreground">{l.doneDescription(email)}</p>
      </div>
      {m.google_meet_link ? (
        <Button asChild className="w-full"><a href={m.google_meet_link} target="_blank" rel="noreferrer"><VideoCamera className="mr-2 h-4 w-4" />{l.join}</a></Button>
      ) : (
        <p className="text-sm text-muted-foreground">{l.noMeet(m.host_name)}</p>
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild variant="outline">
          <a href={googleCalendarUrl({ title: l.calendarTitle(m.host_name, positionTitle), startMs: start, endMs: start + m.duration_minutes * 60_000, location: m.google_meet_link })} target="_blank" rel="noreferrer">
            <CalendarIcon className="mr-2 h-4 w-4" />{l.addGoogle}
          </a>
        </Button>
        {result.manage_url && <Button asChild variant="ghost"><a href={result.manage_url}>{l.manage}</a></Button>}
      </div>
    </div>
  );
}
