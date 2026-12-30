import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TimeGrid, type TimeGridArea } from '@autonexhub/react';

/**
 * Columnas (días, espacios o personas) por horas: las clases de Planificación y del portal, y las entrevistas de Agenda. Lo
 * que coincide a la misma hora se reparte la columna, y al pasar por encima o llegar con el teclado se lee entero. Un bloque
 * se mueve arrastrándolo (`onDropAt`). De fondo, franjas (`areasOf`), y en lo vacío se elige un rato arrastrando
 * (`onSelectRange`).
 */
const meta: Meta = { title: 'Pantallas de Marta/TimeGrid', tags: ['autodocs'] };
export default meta;

const WEEK = [
  { key: '0', label: 'Lunes', sub: '22 dic' }, { key: '1', label: 'Martes', sub: '23 dic', highlight: true },
  { key: '2', label: 'Miércoles', sub: '24 dic' }, { key: '3', label: 'Jueves', sub: '25 dic' }, { key: '4', label: 'Viernes', sub: '26 dic' },
];

type Session = { id: string; col: string; start: string; end: string; title: string; who: string; color: string; cancelled?: boolean };
const SESSIONS: Session[] = [
  { id: 's1', col: '0', start: '09:00', end: '10:00', title: 'Pilates', who: 'Ana', color: '#1D69FF' },
  { id: 's2', col: '0', start: '09:30', end: '10:30', title: 'Spinning', who: 'Luis', color: '#F59E0B' },
  { id: 's3', col: '1', start: '18:00', end: '19:00', title: 'Yoga', who: 'Marta', color: '#10B981' },
  { id: 's4', col: '2', start: '10:00', end: '11:00', title: 'Body pump', who: 'Ana', color: '#1D69FF', cancelled: true },
];

/**
 * Dos clases a la vez, el lunes: donde la hora no cabe entera sale solo la de empezar (`time`, que ya llega escrita). La del
 * miércoles está anulada (`isCancelled`): en gris, tachada y sin poder arrastrarla.
 */
export const Clases: StoryObj = {
  render: function Clases() {
    const [items, setItems] = useState(SESSIONS);
    return (
      <TimeGrid
        columns={WEEK}
        itemsOf={(k) => items.filter((s) => s.col === k)}
        span={(s) => s}
        startMin={8 * 60}
        endMin={20 * 60}
        isCancelled={(s) => !!s.cancelled}
        itemColor={(s) => s.color}
        onDropAt={(col, id, minutes) => setItems((all) => all.map((s) => {
          if (s.id !== id) return s;
          const len = (Number(s.end.slice(0, 2)) * 60 + Number(s.end.slice(3, 5))) - (Number(s.start.slice(0, 2)) * 60 + Number(s.start.slice(3, 5)));
          const from = Math.round(minutes / 5) * 5;
          const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
          return { ...s, col, start: hm(from), end: hm(from + len) };
        }))}
        renderItem={(s, { time, hovered, height }) => (
          <>
            {time}
            <div className={hovered ? 'font-medium' : 'truncate font-medium'}>{s.cancelled ? <s>{s.title}</s> : s.title}</div>
            {(hovered || height > 42) && <div className="truncate text-muted-foreground">{s.who}</div>}
          </>
        )}
      />
    );
  },
};

type Block = { id: string; col: string; start: string; end: string; kind: 'interview' | 'busy'; title: string };
const AVAILABLE: TimeGridArea[] = [{ start: '09:00', end: '14:00', kind: 'available' }, { start: '15:00', end: '18:00', kind: 'available' }];

/** En blanco, lo que se puede reservar, y en gris, el resto. Arrastrando en lo vacío se bloquea un rato. */
export const Agenda: StoryObj = {
  render: function Agenda() {
    const [blocked, setBlocked] = useState<Record<string, TimeGridArea[]>>({ '3': [{ start: '11:00', end: '12:00', kind: 'blocked', title: 'Bloqueado' }] });
    const items: Block[] = [
      { id: 'i1', col: '0', start: '10:00', end: '10:30', kind: 'interview', title: 'Laura Vidal, Account Executive' },
      { id: 'b1', col: '1', start: '12:00', end: '13:00', kind: 'busy', title: 'Ocupado' },
      { id: 'i2', col: '4', start: '16:00', end: '16:45', kind: 'interview', title: 'Marc Soler, Backend' },
    ];
    return (
      <TimeGrid
        columns={WEEK}
        itemsOf={(k) => items.filter((b) => b.col === k)}
        span={(b) => b}
        startMin={8 * 60}
        endMin={19 * 60}
        areasOf={(k) => [...AVAILABLE, ...(blocked[k] ?? [])]}
        onSelectRange={(col, from, to) => {
          const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
          setBlocked((all) => ({ ...all, [col]: [...(all[col] ?? []), { start: hm(from), end: hm(to), kind: 'blocked', title: 'Bloqueado' }] }));
        }}
        itemClassName={(b) => (b.kind === 'busy' ? 'bg-muted text-muted-foreground' : '')}
        itemColor={(b) => (b.kind === 'interview' ? 'var(--primary)' : undefined)}
        renderItem={(b, { time }) => (
          <>
            {time}
            <div className="truncate font-medium">{b.title}</div>
          </>
        )}
      />
    );
  },
};
