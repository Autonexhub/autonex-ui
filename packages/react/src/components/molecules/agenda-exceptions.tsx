import { useState } from 'react';
import { TrashIcon } from '@phosphor-icons/react';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from '../ui/item';
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { DatePicker } from './date-picker';
import { TimeSelect, type TimeSelectLabels } from './time-select';
import { dateLong } from '../../lib/booking-time';
import { capFirst } from '../../lib/format';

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
  /** Qué se hace ese día: libre u otro horario. */
  kind: string;
  off: string;
  custom: string;
  from: string;
  to: string;
  add: string;
  remove: (date: string) => string;
  time?: Partial<TimeSelectLabels>;
}

export const defaultAgendaExceptionsLabels: AgendaExceptionsLabels = {
  title: 'Días especiales',
  description: 'Un día libre o un horario distinto solo para ese día.',
  empty: 'No tienes días especiales.',
  date: 'Día',
  kind: 'Qué pasa ese día',
  off: 'Día libre',
  custom: 'Horario especial',
  from: 'Desde',
  to: 'Hasta',
  add: 'Añadir',
  remove: (d) => `Quitar ${d}`,
};

export function AgendaExceptions({ items, busy, today, onAdd, onRemove, labels: labelsProp }: {
  items: AgendaException[];
  busy: boolean;
  /** «YYYY-MM-DD»: el primer día que se puede elegir. */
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
        <CardTitle>{l.title}</CardTitle>
        <CardDescription>{l.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {items.length === 0 ? (
          <p className="text-muted-foreground">{l.empty}</p>
        ) : (
          <ItemGroup>
            {items.map((e) => (
              <Item key={e.date} role="listitem" variant="muted" size="sm">
                <ItemContent>
                  <ItemTitle>{capFirst(dateLong(e.date, true))}</ItemTitle>
                  <ItemDescription>{e.kind === 'off' ? l.off : `${l.custom}, ${e.ranges.join(', ')}`}</ItemDescription>
                </ItemContent>
                <ItemActions>
                  <Button variant="ghost" size="icon-sm" disabled={busy} aria-label={l.remove(e.date)} onClick={() => onRemove(e.date)}>
                    <TrashIcon />
                  </Button>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44"><DatePicker value={date} onChange={setDate} min={today} size="field" placeholder={l.date} /></div>
          <Select value={kind} onValueChange={(v) => setKind(v as 'off' | 'custom')}>
            <SelectTrigger className="w-40" aria-label={l.kind}><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="off">{l.off}</SelectItem>
                <SelectItem value="custom">{l.custom}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          {kind === 'custom' && (
            <>
              <TimeSelect className="w-28" value={from} onChange={setFrom} step={15} labels={l.time} aria-label={l.from} />
              <span className="text-muted-foreground">–</span>
              <TimeSelect className="w-28" value={to} onChange={setTo} step={15} labels={l.time} aria-label={l.to} />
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
