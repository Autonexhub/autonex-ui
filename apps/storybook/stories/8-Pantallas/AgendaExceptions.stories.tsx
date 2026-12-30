import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { AgendaExceptions, type AgendaException } from '@autonexhub/react';

const meta: Meta = {
  title: 'Pantallas de Marta/TimeGrid',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Los días en que una agenda no sigue su horario: un día libre u otras horas solo para esa fecha. Añadir otra vez una fecha cambia lo que tenía.',
      },
    },
  },
};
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

export const AgendaExceptionsConDias: Story = {
  name: 'AgendaExceptions: con días',
  render: () => <Demo initial={[{ date: '2026-12-24', kind: 'off', ranges: [] }, { date: '2026-12-31', kind: 'custom', ranges: ['09:00-13:00'] }]} />,
};

export const AgendaExceptionsSinDias: Story = { name: 'AgendaExceptions: sin días', render: () => <Demo initial={[]} /> };
