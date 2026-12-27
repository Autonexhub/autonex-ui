import type { Meta, StoryObj } from '@storybook/react';
import { InvoiceTimeline, type InvoiceTimelineEvent } from '@autonexhub/react';

const meta: Meta<typeof InvoiceTimeline> = {
  title: 'Pantallas de Marta/Finance',
  component: InvoiceTimeline,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Lo que ha pasado con una factura, de lo más nuevo a lo más viejo: la frase que da la API, el día y la hora de Madrid y quién lo hizo. Sin nombre, lo hizo el sistema.',
      },
    },
  },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
};

export default meta;
type Story = StoryObj<typeof InvoiceTimeline>;

const event = (id: number, label: string, at: string, actor: InvoiceTimelineEvent['actor'] = null): InvoiceTimelineEvent => ({
  id,
  label,
  actor,
  at,
});

/** De más antiguo a más reciente, como llegan de la API. */
const EVENTS: InvoiceTimelineEvent[] = [
  event(1, 'Creada por el ciclo mensual', '2026-10-18T05:00:00Z'),
  event(2, 'Emitida y enviada al cliente', '2026-10-18T09:12:00Z', { id: 7, name: 'Javier Herrera' }),
  event(3, 'Cobro enviado al banco', '2026-10-18T09:13:00Z'),
  event(4, 'El banco rechazó el cobro: fondos insuficientes', '2026-10-21T06:40:00Z'),
  event(5, 'Reintento del cobro', '2026-10-22T10:05:00Z', { id: 7, name: 'Javier Herrera' }),
];

export const InvoiceTimelineConUnCobroRechazado: Story = {
  name: 'InvoiceTimeline: con un cobro rechazado',
  args: { events: EVENTS },
};

export const InvoiceTimelineSinMovimientos: Story = {
  name: 'InvoiceTimeline: sin movimientos',
  args: { events: [] },
};
