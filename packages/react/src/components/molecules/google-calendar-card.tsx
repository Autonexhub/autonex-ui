import { useEffect, useState } from 'react';
import { Calendar, CheckCircle } from '@phosphor-icons/react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '../ui/alert-dialog';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Checkbox } from '../ui/checkbox';
import { Field, FieldLabel } from '../ui/field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Skeleton } from '../ui/skeleton';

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
  /** null = not loaded (or not connected). */
  calendars: GoogleCalendarEntry[] | null;
  loadingCalendars: boolean;
  busy: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  onSaveCalendars: (eventCalendarId: string, busyIds: string[]) => void;
  labels?: Partial<GoogleCalendarCardLabels>;
}) {
  const l = { ...defaultGoogleCalendarCardLabels, ...labelsProp };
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
        <CardTitle className="flex items-center gap-2 text-base"><Calendar className="h-4 w-4" />{l.title}</CardTitle>
        {!google.connected && <CardDescription>{l.notConnected}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-4">
        {!google.connected ? (
          <Button onClick={onConnect} disabled={busy}>{l.connect}</Button>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-sm">
                <CheckCircle className="h-4 w-4 text-primary" weight="fill" />
                {l.connectedAs(google.account_email ?? google.calendar_id ?? '')}
              </p>
              <Button variant="outline" size="sm" onClick={() => setConfirm(true)} disabled={busy}>{l.disconnect}</Button>
            </div>

            {loadingCalendars ? (
              <div className="space-y-2"><Skeleton className="h-9 w-full" /><Skeleton className="h-20 w-full" /></div>
            ) : calendars && (
              <div className="space-y-4">
                <Field>
                  <FieldLabel>{l.eventCalendar}</FieldLabel>
                  <Select value={eventId} onValueChange={setEventId}>
                    <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {writable.map((c) => <SelectItem key={c.id} value={c.id}>{c.summary}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">{l.busyCalendars}</legend>
                  {calendars.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 text-sm">
                      <Checkbox checked={busyIds.includes(c.id)} onCheckedChange={(v) => toggleBusy(c.id, v === true)} />
                      {c.summary}
                    </label>
                  ))}
                </fieldset>
                <Button variant="secondary" size="sm" disabled={busy || !eventId || busyIds.length === 0}
                  onClick={() => onSaveCalendars(eventId, busyIds)}>
                  {l.saveCalendars}
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{l.disconnectTitle}</AlertDialogTitle>
            <AlertDialogDescription>{l.disconnectBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{l.cancel}</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setConfirm(false); onDisconnect(); }}>{l.disconnect}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
