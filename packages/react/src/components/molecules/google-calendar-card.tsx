import { useEffect, useId, useState } from 'react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../ui/alert-dialog';
import { Button } from '../ui/button';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '../ui/field';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Skeleton } from '../ui/skeleton';
import { ServiceIcon } from './service-icon';

/**
 * Conectar el Google Calendar de una persona: conectar / desconectar (con confirmación), el calendario donde se
 * crean las reuniones (solo los que admiten escritura) y los calendarios que la marcan como ocupada.
 * Viene de Marta › Agenda › Configuración. Textos por `labels` (castellano por defecto).
 */

export interface GoogleCalendarStatus {
  connected: boolean;
  account_email?: string | null;
  calendar_id?: string | null;
  busy_calendar_ids?: string[] | null;
}
export interface GoogleCalendarEntry { id: string; summary: string; access_role: string; primary?: boolean }

export interface GoogleCalendarCardLabels {
  title: string;
  notConnected: string;
  connect: string;
  connectedAs: (email: string) => string;
  disconnect: string;
  disconnectTitle: string;
  disconnectBody: string;
  cancel: string;
  eventCalendar: string;
  busyCalendars: string;
  saveCalendars: string;
}

export const defaultGoogleCalendarCardLabels: GoogleCalendarCardLabels = {
  title: 'Google Calendar',
  notConnected: 'Conecta tu cuenta para que las reuniones se añadan solas a tu calendario y nadie reserve cuando ya estás ocupado.',
  connect: 'Conectar Google Calendar',
  connectedAs: (e) => `Conectado como ${e}`,
  disconnect: 'Desconectar',
  disconnectTitle: '¿Desconectar Google Calendar?',
  disconnectBody: 'Las nuevas reuniones no se añadirán a tu calendario y tus eventos dejarán de contar como ocupado.',
  cancel: 'Cancelar',
  eventCalendar: 'Calendario donde se crean las reuniones',
  busyCalendars: 'Calendarios que te marcan como ocupado',
  saveCalendars: 'Guardar calendarios',
};

export function GoogleCalendarCard({ google, calendars, loadingCalendars, busy, onConnect, onDisconnect, onSaveCalendars, labels: labelsProp }: {
  google: GoogleCalendarStatus;
  /** `null`: sin cargar o sin conectar. */
  calendars: GoogleCalendarEntry[] | null;
  loadingCalendars: boolean;
  busy: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onSaveCalendars: (eventCalendarId: string, busyIds: string[]) => void;
  labels?: Partial<GoogleCalendarCardLabels>;
}) {
  const l = { ...defaultGoogleCalendarCardLabels, ...labelsProp };
  const id = useId();
  const [confirm, setConfirm] = useState(false);
  const [eventId, setEventId] = useState(google.calendar_id ?? '');
  const [busyIds, setBusyIds] = useState<string[]>(google.busy_calendar_ids ?? (google.calendar_id ? [google.calendar_id] : []));
  useEffect(() => {
    setEventId(google.calendar_id ?? '');
    setBusyIds(google.busy_calendar_ids ?? (google.calendar_id ? [google.calendar_id] : []));
  }, [google.calendar_id, google.busy_calendar_ids]);

  const writable = (calendars ?? []).filter((c) => c.access_role === 'owner' || c.access_role === 'writer');
  const toggleBusy = (id: string, on: boolean) => setBusyIds((ids) => (on ? [...new Set([...ids, id])] : ids.filter((x) => x !== id)));

  return (
    <Card>
      <CardHeader>
        <div className="flex gap-3.5">
          <ServiceIcon service="google-calendar" className="mt-0.5" />
          <div className="flex min-w-0 flex-col gap-1.5">
            <CardTitle>{l.title}</CardTitle>
            <CardDescription>{google.connected ? l.connectedAs(google.account_email ?? google.calendar_id ?? '') : l.notConnected}</CardDescription>
          </div>
        </div>
        {google.connected && (
          <CardAction>
            <Button variant="outline" size="sm" onClick={() => setConfirm(true)} disabled={busy}>{l.disconnect}</Button>
          </CardAction>
        )}
      </CardHeader>
      {!google.connected ? (
        <CardContent><Button onClick={onConnect} disabled={busy}>{l.connect}</Button></CardContent>
      ) : loadingCalendars ? (
        <CardContent className="flex flex-col gap-4"><Skeleton className="h-9" /><Skeleton className="h-20" /></CardContent>
      ) : calendars && (
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor={`${id}-event`}>{l.eventCalendar}</FieldLabel>
              <Select value={eventId} onValueChange={setEventId}>
                <SelectTrigger id={`${id}-event`}><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {writable.map((c) => <SelectItem key={c.id} value={c.id}>{c.summary}</SelectItem>)}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <FieldSet>
              <FieldLegend variant="label">{l.busyCalendars}</FieldLegend>
              <FieldGroup data-slot="checkbox-group">
                {calendars.map((c) => (
                  <Field key={c.id} orientation="horizontal">
                    <Checkbox id={`${id}-${c.id}`} checked={busyIds.includes(c.id)} onCheckedChange={(v) => toggleBusy(c.id, v === true)} />
                    <FieldLabel htmlFor={`${id}-${c.id}`} className="font-normal">{c.summary}</FieldLabel>
                  </Field>
                ))}
              </FieldGroup>
            </FieldSet>
            <Field orientation="horizontal">
              <Button disabled={busy || !eventId || busyIds.length === 0} onClick={() => onSaveCalendars(eventId, busyIds)}>{l.saveCalendars}</Button>
            </Field>
          </FieldGroup>
        </CardContent>
      )}

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.disconnectTitle}</AlertDialogTitle>
            <AlertDialogDescription>{l.disconnectBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => { setConfirm(false); onDisconnect(); }}>{l.disconnect}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
