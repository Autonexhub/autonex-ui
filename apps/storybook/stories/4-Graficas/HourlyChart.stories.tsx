import type { Meta, StoryObj } from '@storybook/react-vite';
import { HourlyChart } from '@autonexhub/react';
import { inCard } from '../in-card';

const meta: Meta<typeof HourlyChart> = {
  title: 'Gráficas/AreaChart',
  component: HourlyChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'A qué horas llaman o escriben. Una línea por canal, con el mismo nombre y color que su etiqueta (`ChannelBadge`). Los canales sin actividad no salen.',
      },
    },
  },
  decorators: [inCard('Conversaciones por hora')],
};
export default meta;
type Story = StoryObj<typeof HourlyChart>;

export const HourlyChartCanales: Story = {
  name: 'HourlyChart: canales',
  args: {
    data: Array.from({ length: 24 }, (_, hour) => {
      const peak = 20 * Math.exp(-(((hour - 13) / 4) ** 2));
      return { hour, voice: Math.round(peak), whatsapp: Math.round(peak * 0.7 + (hour > 18 ? 3 : 0)), web: Math.round(peak * 0.4), instagram: 0 };
    }),
  },
};

export const HourlyChartSinActividad: Story = { name: 'HourlyChart: sin actividad', args: { data: [] } };
