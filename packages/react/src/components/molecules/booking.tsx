import { useMemo } from "react";
import {
  ArrowLeftIcon, CalendarBlankIcon, CheckIcon, ClockIcon, GlobeIcon, VideoCameraIcon, WarningCircleIcon,
} from "@phosphor-icons/react";
import { Alert, AlertDescription } from "../ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty";
import { Field, FieldGroup, FieldLabel, FieldTitle } from "../ui/field";
import { Input } from "../ui/input";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from "../ui/item";
import { Progress } from "../ui/progress";
import { Skeleton } from "../ui/skeleton";
import { Textarea } from "../ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "../ui/toggle-group";
import { dateLong, endTime, fromDateKey, googleCalendarUrl, guestTime, toDateKey, tzCity, wallToInstant } from "../../lib/booking-time";
import { cover } from "../../lib/cover";
import { capFirst } from "../../lib/format";
import { initialsFromName } from "../../lib/initials";
import { cn } from "../../lib/utils";
import { ServiceIcon } from "./service-icon";

/**
 * Piezas de una página de reserva (Marta /agendar/:ref): en qué paso va, con quién es y los pasos Fecha → Hora →
 * Tus datos → Confirmada. Solo pintan: el estado y la API los lleva la app. Las horas son las del reloj del anfitrión
 * («YYYY-MM-DD» y «HH:mm»); ver lib/booking-time. Los textos se cambian con `labels`.
 */

export type BookingStepKey = "date" | "time" | "details" | "done";
const STEPS: BookingStepKey[] = ["date", "time", "details", "done"];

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
  /** «Paso 2 de 4». */
  stepOf: (step: number, total: number) => string;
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
  steps: { date: "Fecha", time: "Hora", details: "Tus datos", done: "Confirmada" },
  stepOf: (n, total) => `Paso ${n} de ${total}`,
  minutes: (n) => `${n} min`,
  videoCall: "Videollamada",
  meeting: "Reunión",
  meetingFor: (p) => `Reunión para ${p}`,
  hostTimezone: (c) => `Horas en hora de ${c}`,
  chooseHost: "¿Con quién quieres la reunión?",
  chooseDate: "Elige un día",
  noDatesTitle: "No hay horas libres",
  noDatesDescription: "No quedan horas libres en las próximas semanas. Escribe a quien te envió el enlace.",
  chooseTime: "Elige una hora",
  noTimes: "Ese día ya no quedan horas libres. Elige otro día.",
  changeDate: "Cambiar día",
  yourTimeHint: (c) => `Debajo de cada hora, la hora en tu zona (${c}); ±1 = otro día.`,
  name: "Nombre y apellidos",
  email: "Email",
  phone: "Teléfono (opcional)",
  notes: "Algo que quieras contar (opcional)",
  submit: "Confirmar reunión",
  submitting: "Reservando…",
  changeTime: "Cambiar hora",
  privacy: "Usaremos estos datos solo para esta reunión.",
  doneTitle: "¡Reunión confirmada!",
  doneDescription: (e) => `Te hemos enviado un email a ${e} con los detalles y el evento para tu calendario.`,
  join: "Unirse a la videollamada",
  noMeet: (h) => `${h} te enviará el enlace de la videollamada antes de la reunión.`,
  addGoogle: "Añadir a Google Calendar",
  manage: "Cambiar o cancelar",
  calendarTitle: (h, p) => `Reunión con ${h}${p ? `, ${p}` : ""}`,
};

const useLabels = (labels?: Partial<BookingLabels>): BookingLabels => ({
  ...defaultBookingLabels,
  ...labels,
  steps: { ...defaultBookingLabels.steps, ...labels?.steps },
});

export function BookingProgress({ step, labels }: { step: BookingStepKey; labels?: Partial<BookingLabels> }) {
  const l = useLabels(labels);
  const at = STEPS.indexOf(step) + 1;
  return (
    <Field>
      <FieldTitle>
        {l.steps[step]}
        <span className="ml-auto font-normal text-muted-foreground">{l.stepOf(at, STEPS.length)}</span>
      </FieldTitle>
      <Progress aria-label={l.stepOf(at, STEPS.length)} value={(at / STEPS.length) * 100} />
    </Field>
  );
}

function HostAvatar({ host }: { host: BookingHost }) {
  return (
    <ItemMedia>
      <Avatar size="lg">
        {host.avatar_url && <AvatarImage src={host.avatar_url} alt="" />}
        <AvatarFallback>{initialsFromName(host.display_name)}</AvatarFallback>
      </Avatar>
    </ItemMedia>
  );
}

export function BookingHeader({ host, positionTitle, labels }: { host: BookingHost; positionTitle?: string | null; labels?: Partial<BookingLabels> }) {
  const l = useLabels(labels);
  return (
    <Item className="p-0">
      <HostAvatar host={host} />
      <ItemContent>
        <ItemDescription>{positionTitle ? l.meetingFor(positionTitle) : l.meeting}</ItemDescription>
        <h1 className="text-lg leading-tight font-semibold">{host.display_name}</h1>
        {host.title && <ItemDescription>{host.title}</ItemDescription>}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><ClockIcon />{l.minutes(host.duration_minutes)}</span>
          <span className="flex items-center gap-1"><VideoCameraIcon />{l.videoCall}</span>
          <span className="flex items-center gap-1"><GlobeIcon />{l.hostTimezone(tzCity(host.timezone))}</span>
        </div>
      </ItemContent>
    </Item>
  );
}

/** El título de un paso y, si lo hay, el botón para volver al anterior. */
function StepHeading({ children, back, onBack, disabled }: { children: string; back?: string; onBack?: () => void; disabled?: boolean }) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-2">
      <h2 className="text-sm font-medium">{children}</h2>
      {back && (
        <Button type="button" variant="ghost" size="sm" onClick={onBack} disabled={disabled}>
          <ArrowLeftIcon data-icon="inline-start" />
          {back}
        </Button>
      )}
    </div>
  );
}

export function BookingHostStep<H extends BookingHost>({ hosts, onSelect, labels }: { hosts: H[]; onSelect: (h: H) => void; labels?: Partial<BookingLabels> }) {
  const l = useLabels(labels);
  return (
    <div className="flex flex-col gap-3">
      <StepHeading>{l.chooseHost}</StepHeading>
      <ItemGroup className="gap-2">
        {hosts.map((h) => (
          <Item key={h.id} role="listitem" variant="outline" className="relative hover:bg-muted">
            <HostAvatar host={h} />
            <ItemContent>
              <ItemTitle>
                <button type="button" className={cn(cover, "after:rounded-2xl")} onClick={() => onSelect(h)}>
                  {h.display_name}
                </button>
              </ItemTitle>
              {h.title && <ItemDescription>{h.title}</ItemDescription>}
            </ItemContent>
            <ItemActions className="text-muted-foreground">{l.minutes(h.duration_minutes)}</ItemActions>
          </Item>
        ))}
      </ItemGroup>
    </div>
  );
}

export function BookingDateStep({ days, loading, selected, onSelect, labels }: {
  days: BookingDay[]; loading: boolean; selected: string | null; onSelect: (date: string) => void; labels?: Partial<BookingLabels>;
}) {
  const l = useLabels(labels);
  const free = useMemo(() => new Set(days.map((d) => d.date)), [days]);
  if (loading) return <Skeleton className="mx-auto h-72 w-64 rounded-2xl" />;
  if (!days.length) return (
    <Empty className="p-6">
      <EmptyHeader>
        <EmptyMedia variant="icon"><CalendarBlankIcon /></EmptyMedia>
        <EmptyTitle>{l.noDatesTitle}</EmptyTitle>
        <EmptyDescription>{l.noDatesDescription}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
  const first = fromDateKey(days[0]!.date);
  const last = fromDateKey(days[days.length - 1]!.date);
  return (
    <div className="flex flex-col gap-3">
      <StepHeading>{l.chooseDate}</StepHeading>
      <Calendar
        className="mx-auto"
        mode="single"
        defaultMonth={selected ? fromDateKey(selected) : first}
        startMonth={first}
        endMonth={last}
        selected={selected ? fromDateKey(selected) : undefined}
        disabled={(day: Date) => !free.has(toDateKey(day))}
        onSelect={(d?: Date) => { if (d) onSelect(toDateKey(d)); }}
      />
    </div>
  );
}

export function BookingTimeStep({ date, slots, loading, selected, hostTz, guestTz, durationMinutes = 0, onSelect, onBack, labels }: {
  date: string; slots: string[]; loading: boolean; selected: string | null; hostTz: string; guestTz: string;
  /** Con ella, cada hora dice hasta cuándo dura: «10:00–11:00». */
  durationMinutes?: number;
  onSelect: (time: string) => void; onBack: () => void; labels?: Partial<BookingLabels>;
}) {
  const l = useLabels(labels);
  const grid = cn("grid w-full gap-2", durationMinutes > 0 ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-3 sm:grid-cols-4");
  const until = (time: string, tz: string) => (durationMinutes > 0 ? `–${endTime(date, time, durationMinutes, hostTz, tz)}` : "");
  return (
    <div className="flex flex-col gap-3">
      <StepHeading back={l.changeDate} onBack={onBack}>{capFirst(dateLong(date))}</StepHeading>
      {loading ? (
        <div className={grid}>{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-9 rounded-3xl" />)}</div>
      ) : !slots.length ? (
        <p className="text-sm text-muted-foreground">{l.noTimes}</p>
      ) : (
        <ToggleGroup
          type="single"
          variant="outline"
          aria-label={l.chooseTime}
          value={selected ?? ""}
          // Pulsar otra vez la elegida la quitaría: aquí es seguir con ella.
          onValueChange={(time) => onSelect(time || selected!)}
          className={grid}
        >
          {slots.map((s) => {
            const theirs = guestTime(date, s, hostTz, guestTz);
            return (
              <ToggleGroupItem key={s} value={s} className="h-auto min-h-9 flex-col gap-0 py-1.5 tabular-nums">
                {s}{until(s, hostTz)}
                {theirs && (
                  <span className="text-xs font-normal text-muted-foreground">
                    {theirs.time}{until(s, guestTz)}{theirs.dayShift ? (theirs.dayShift < 0 ? " −1" : " +1") : ""}
                  </span>
                )}
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      )}
      {!loading && slots.length > 0 && guestTime(date, slots[0]!, hostTz, guestTz) && (
        <p className="text-xs text-muted-foreground">{l.yourTimeHint(tzCity(guestTz))}</p>
      )}
    </div>
  );
}

export function BookingDetailsStep({ value, onChange, onSubmit, onBack, submitting, error, summary, emailLocked, labels }: {
  value: BookingDetails; onChange: (v: BookingDetails) => void; onSubmit: () => void; onBack: () => void;
  submitting: boolean; error: string | null;
  /** Lo que se reserva: «miércoles, 23 de diciembre, 10:00». */
  summary: string;
  emailLocked?: boolean; labels?: Partial<BookingLabels>;
}) {
  const l = useLabels(labels);
  const set = (k: keyof BookingDetails) => (e: { target: { value: string } }) => onChange({ ...value, [k]: e.target.value });
  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); onSubmit(); }} noValidate>
      <StepHeading back={l.changeTime} onBack={onBack} disabled={submitting}>{capFirst(summary)}</StepHeading>
      {error && (
        <Alert variant="destructive">
          <WarningCircleIcon />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="bk-name">{l.name}</FieldLabel>
          <Input id="bk-name" autoComplete="name" required value={value.name} onChange={set("name")} />
        </Field>
        <Field>
          <FieldLabel htmlFor="bk-email">{l.email}</FieldLabel>
          <Input id="bk-email" type="email" autoComplete="email" required value={value.email} onChange={set("email")} readOnly={emailLocked} />
        </Field>
        <Field>
          <FieldLabel htmlFor="bk-phone">{l.phone}</FieldLabel>
          <Input id="bk-phone" type="tel" autoComplete="tel" value={value.phone} onChange={set("phone")} />
        </Field>
        <Field>
          <FieldLabel htmlFor="bk-notes">{l.notes}</FieldLabel>
          <Textarea id="bk-notes" rows={3} maxLength={2000} value={value.notes} onChange={set("notes")} />
        </Field>
        <Button type="submit" disabled={submitting}>{submitting ? l.submitting : l.submit}</Button>
      </FieldGroup>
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
  const calendar = googleCalendarUrl({
    title: l.calendarTitle(m.host_name, positionTitle), startMs: start, endMs: start + m.duration_minutes * 60_000, location: m.google_meet_link,
  });
  return (
    <Empty className="p-0">
      <EmptyHeader>
        <EmptyMedia variant="icon"><CheckIcon /></EmptyMedia>
        <EmptyTitle>{l.doneTitle}</EmptyTitle>
        <p className="font-medium">{capFirst(dateLong(date, true))}, {time} ({tzCity(m.timezone)})</p>
        <EmptyDescription>{l.doneDescription(email)}</EmptyDescription>
        {!m.google_meet_link && <EmptyDescription>{l.noMeet(m.host_name)}</EmptyDescription>}
      </EmptyHeader>
      <EmptyContent>
        {m.google_meet_link && (
          <Button asChild>
            <a href={m.google_meet_link} target="_blank" rel="noreferrer"><VideoCameraIcon data-icon="inline-start" />{l.join}</a>
          </Button>
        )}
        <Button asChild variant="outline">
          <a href={calendar} target="_blank" rel="noreferrer"><ServiceIcon service="google-calendar" size="sm" data-icon="inline-start" />{l.addGoogle}</a>
        </Button>
        {result.manage_url && <Button asChild variant="ghost"><a href={result.manage_url}>{l.manage}</a></Button>}
      </EmptyContent>
    </Empty>
  );
}
