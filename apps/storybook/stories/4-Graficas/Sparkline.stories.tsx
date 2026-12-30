import type { Meta, StoryObj } from '@storybook/react-vite';
import { Sparkline } from '@autonexhub/react';

/** La tendencia de una cifra, sin ejes ni números. Va dentro de una tarjeta de cifra o de una celda. */
const meta: Meta<typeof Sparkline> = {
  title: 'Gráficas/AreaChart',
  component: Sparkline,
  tags: ['autodocs'],
  args: { width: 160, height: 40, ariaLabel: 'Llamadas resueltas, últimos 8 días' },
};
export default meta;
type Story = StoryObj<typeof Sparkline>;

export const SparklineConRelleno: Story = {
  name: 'Sparkline: con relleno',
  args: { values: [62, 64, 61, 70, 72, 68, 75, 78], fill: true },
};

/** Los días sin datos cortan la línea. */
export const SparklineConDiasSinDatos: Story = {
  name: 'Sparkline: con días sin datos',
  args: { values: [40, 45, null, 50, 58, null, 61, 66] },
};
