import { useState } from 'react';
import { Trash } from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { DatePicker } from '../ui/date-picker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { TimeSelect, type TimeSelectLabels } from './search-select';
import { dateLong } from '../../lib/booking-time';

/**
 * Días especiales de una agenda: un día libre, o un horario distinto solo para esa fecha. Una fecha que se vuelve a
 * añadir sustituye lo que tenía. Viene de Marta › Agenda › Configuración. Textos por `labels` (castellano por defecto).
 */

export interface AgendaException { date: string; kind: 'off' | 'custom'; ranges: string[] }

export interface AgendaExceptionsLabels {
  title: string;
  description: string;
  empty: string;
  date: string;
  off: string;
  custom: string;
  add: string;
  remove: (date: string) => string;
  time?: Partial<TimeSelectLabels>;
}

export const defaultAgendaExceptionsLabels: AgendaExceptionsLabels = {
  title: 'Días especiales',
  description: 'Un día libre o un horario distinto solo para ese día.',
  empty: 'No tienes días especiales.',
  date: 'Día',
  off: 'Día libre',
  custom: 'Horario especial',
  add: 'Añadir',
  remove: (d) => `Quitar ${d}`,
};

export function AgendaExceptions({ items, busy, today, onAdd, onRemove, labels: labelsProp }: {
  items: AgendaException[];
  busy: boolean;
  /** 'YYYY-MM-DD': earliest date that can be picked. */
  today: string;
  onAdd: (date: string, kind: 'off' | 'custom', ranges: string[]) => void;
  onRemove: (date: string) => void;
  labels?: Partial<AgendaExceptionsLabels>;
}) {
  const l = { ...defaultAgendaExceptionsLabels, ...labelsProp };
  const [date, setDate] = useState<string | null>(null);
  const [kind, setKind] = useState<'off' | 'custom'>('off');
  const [from, setFrom] = useState('09:00');
  const [to, setTo] = useState('13:00');
  const valid = !!date && (kind === 'off' || from < to);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{l.title}</CardTitle>
        <CardDescription>{l.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">{l.empty}</p>
        ) : (
          <ul className="divide-y divide-border rounded-md border border-border">
            {items.map((e) => (
              <li key={e.date} className="flex items-center gap-3 px-3 py-2 text-sm">
                <span className="flex-1 first-letter:uppercase">{dateLong(e.date, true)}</span>
                <span className="text-muted-foreground">{e.kind === 'off' ? l.off : `${l.custom} · ${e.ranges.join(', ')}`}</span>
                <Button variant="ghost" size="icon" className="h-8 w-8" disabled={busy} aria-label={l.remove(e.date)} onClick={() => onRemove(e.date)}>
                  <Trash className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap items-end gap-2">
          <div className="w-44"><DatePicker value={date} onChange={setDate} min={today} size="field" placeholder={l.date} /></div>
          <div className="w-40">
            <Select value={kind} onValueChange={(v) => setKind(v as 'off' | 'custom')}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="off">{l.off}</SelectItem>
                <SelectItem value="custom">{l.custom}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {kind === 'custom' && (
            <>
              <div className="w-36"><TimeSelect value={from} onChange={setFrom} step={15} labels={l.time} /></div>
              <span className="pb-2 text-xs text-muted-foreground">–</span>
              <div className="w-36"><TimeSelect value={to} onChange={setTo} step={15} labels={l.time} /></div>
            </>
          )}
          <Button variant="secondary" disabled={busy || !valid}
            onClick={() => { if (date) { onAdd(date, kind, kind === 'custom' ? [`${from}-${to}`] : []); setDate(null); } }}>
            {l.add}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
