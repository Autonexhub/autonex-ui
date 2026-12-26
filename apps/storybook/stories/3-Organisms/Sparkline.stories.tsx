import type { Meta, StoryObj } from '@storybook/react';
import { Sparkline } from '@autonexhub/react';

/** La tendencia de una cifra, sin ejes ni números. Va dentro de una tarjeta de cifra o de una celda. */
const meta: Meta<typeof Sparkline> = {
  title: '3-Organisms/Charts/Sparkline',
  component: Sparkline,
  tags: ['autodocs'],
  args: { width: 160, height: 40, ariaLabel: 'Llamadas resueltas, últimos 8 días' },
};
export default meta;
type Story = StoryObj<typeof Sparkline>;

export const ConRelleno: Story = {
  name: 'Con relleno',
  args: { values: [62, 64, 61, 70, 72, 68, 75, 78], fill: true },
};

/** Los días sin datos cortan la línea. */
export const ConDiasSinDatos: Story = {
  name: 'Con días sin datos',
  args: { values: [40, 45, null, 50, 58, null, 61, 66] },
};
