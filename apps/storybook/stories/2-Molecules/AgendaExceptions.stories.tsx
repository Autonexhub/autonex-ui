import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { AgendaExceptions, type AgendaException } from '@autonexhub/react';

/**
 * AgendaExceptions — special days of an agenda (Marta › Agenda › Configuración): a day off, or other hours for one
 * date only. Adding a date again replaces it. Text comes from `labels` (Spanish by default).
 */
const meta: Meta = { title: '2-Molecules/AgendaExceptions', tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj;

function Demo({ initial }: { initial: AgendaException[] }) {
  const [items, setItems] = useState(initial);
  return (
    <AgendaExceptions items={items} busy={false} today="2026-12-21"
      onAdd={(date, kind, ranges) => setItems((xs) => [...xs.filter((x) => x.date !== date), { date, kind, ranges }].sort((a, b) => a.date.localeCompare(b.date)))}
      onRemove={(date) => setItems((xs) => xs.filter((x) => x.date !== date))} />
  );
}

export const ConDias: Story = {
  render: () => <Demo initial={[{ date: '2026-12-24', kind: 'off', ranges: [] }, { date: '2026-12-31', kind: 'custom', ranges: ['09:00-13:00'] }]} />,
};
export const Vacio: Story = { render: () => <Demo initial={[]} /> };
