import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { TimeGrid, type TimeGridArea } from '@autonexhub/react';

/**
 * TimeGrid — columns (days, spaces, people) × an hour axis. Used by Marta › Planificación and the técnico's portal
 * (classes), and by Agenda (interviews). Blocks overlap into lanes and expand on hover; drag a block to move it
 * (`onDropAt`); optional background bands (`areasOf`) and drag-to-select on the empty grid (`onSelectRange`).
 */
const meta: Meta = { title: '2-Molecules/TimeGrid', tags: ['autodocs'] };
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

/** Planificación-style: classes with a colour bar, two overlapping on Monday, one cancelled; drag to move. */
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
        isDraggable={(s) => !s.cancelled}
        itemClassName={(s) => (s.cancelled ? 'opacity-50 line-through' : '')}
        itemStyle={(s) => ({ borderLeft: `3px solid ${s.color}` })}
        onDropAt={(col, id, minutes) => setItems((all) => all.map((s) => {
          if (s.id !== id) return s;
          const len = (Number(s.end.slice(0, 2)) * 60 + Number(s.end.slice(3, 5))) - (Number(s.start.slice(0, 2)) * 60 + Number(s.start.slice(3, 5)));
          const from = Math.round(minutes / 5) * 5;
          const hm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
          return { ...s, col, start: hm(from), end: hm(from + len) };
        }))}
        renderItem={(s, { hovered, height }) => (
          <>
            <div className="font-semibold tabular-nums text-muted-foreground">{s.start}–{s.end}</div>
            <div className={hovered ? 'font-semibold' : 'truncate font-semibold'}>{s.title}</div>
            {(hovered || height > 42) && <div className="truncate text-muted-foreground">{s.who}</div>}
          </>
        )}
      />
    );
  },
};

type Block = { id: string; col: string; start: string; end: string; kind: 'interview' | 'busy'; title: string };
const AVAILABLE: TimeGridArea[] = [{ start: '09:00', end: '14:00', className: 'bg-primary/5' }, { start: '15:00', end: '18:00', className: 'bg-primary/5' }];

/** Agenda-style: available hours shaded, interviews and Google «Ocupado» blocks; drag on the empty grid to block a time. */
export const Agenda: StoryObj = {
  render: function Agenda() {
    const [blocked, setBlocked] = useState<Record<string, TimeGridArea[]>>({ '3': [{ start: '11:00', end: '12:00', className: 'bg-muted', title: 'Bloqueado' }] });
    const items: Block[] = [
      { id: 'i1', col: '0', start: '10:00', end: '10:30', kind: 'interview', title: 'Laura Vidal · Account Executive' },
      { id: 'b1', col: '1', start: '12:00', end: '13:00', kind: 'busy', title: 'Ocupado' },
      { id: 'i2', col: '4', start: '16:00', end: '16:45', kind: 'interview', title: 'Marc Soler · Backend' },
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
          setBlocked((all) => ({ ...all, [col]: [...(all[col] ?? []), { start: hm(from), end: hm(to), className: 'bg-muted', title: 'Bloqueado' }] }));
        }}
        itemClassName={(b) => (b.kind === 'busy' ? 'bg-muted text-muted-foreground' : '')}
        itemStyle={(b) => (b.kind === 'interview' ? { borderLeft: '3px solid var(--primary)' } : {})}
        renderItem={(b) => (
          <>
            <div className="font-semibold tabular-nums text-muted-foreground">{b.start}–{b.end}</div>
            <div className="truncate font-semibold">{b.title}</div>
          </>
        )}
      />
    );
  },
};
