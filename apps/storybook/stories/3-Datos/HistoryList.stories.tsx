import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowsClockwiseIcon, CheckCircleIcon, PhoneIcon, UserIcon } from '@phosphor-icons/react';
import { HistoryList } from '@autonexhub/react';

/** Lo que ha ido cambiando en algo: una incidencia, una candidatura, una factura. Las horas son las de Madrid. */
const meta: Meta<typeof HistoryList> = {
  title: 'Datos/Item',
  component: HistoryList,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  decorators: [(Story) => <div className="max-w-md"><Story /></div>],
};
export default meta;
type Story = StoryObj<typeof HistoryList>;

/** Hace `days` días, a la hora `time` (la de Londres). */
const ago = (days: number, time: string) => `${new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10)}T${time}:00Z`;

/** Qué ha pasado y, debajo, la hora y quién. El motivo, en otra línea, como lo escribió. */
export const HistoryListConMotivo: Story = {
  name: 'HistoryList: con icono y motivo',
  args: {
    events: [
      { id: 4, icon: <CheckCircleIcon />, label: 'Pasa a «Hecha»', at: ago(0, '08:12'), actor: { name: 'Lucía Ferrer' }, reason: 'La pulsera tenía el chip roto. Le hemos dado una nueva.' },
      { id: 3, icon: <UserIcon />, label: 'La lleva Lucía Ferrer', at: ago(1, '15:13'), actor: { name: 'Marc Vidal' } },
      { id: 2, icon: <ArrowsClockwiseIcon />, label: 'Pasa a «En curso»', at: ago(1, '15:05'), actor: { name: 'Marc Vidal' } },
      { id: 1, icon: <PhoneIcon />, label: 'Creada desde una llamada', at: ago(3, '09:05'), actor: null },
    ],
  },
};

/** Si todo es de lo mismo, sin iconos. */
export const HistoryListSinIconos: Story = {
  name: 'HistoryList: sin iconos',
  args: {
    events: [
      { id: 5, label: 'Se vuelve a cobrar', at: '2026-10-22T10:05:00Z', actor: { name: 'Javier Herrera' } },
      { id: 4, label: 'El banco rechazó el cobro: fondos insuficientes', at: '2026-10-21T06:40:00Z', actor: null },
      { id: 3, label: 'Cobro enviado al banco', at: '2026-10-18T09:13:00Z', actor: null },
      { id: 2, label: 'Emitida y enviada al cliente', at: '2026-10-18T09:12:00Z', actor: { name: 'Javier Herrera' } },
    ],
  },
};

export const HistoryListVacio: Story = { name: 'HistoryList: sin cambios', args: { events: [] } };
