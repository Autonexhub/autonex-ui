import type { Meta, StoryObj } from '@storybook/react';
import { DailyStatsChart, type DailyStatsData } from '@autonexhub/react';

const data: DailyStatsData = {
  daily: Array.from({ length: 14 }, (_, i) => ({
    date: `2026-09-${String(i + 1).padStart(2, '0')}`,
    calls: 20 + ((i * 7) % 23),
    cost: 8 + ((i * 3) % 9) + 0.35,
    bookings: (i * 5) % 6,
  })),
  totals: {
    total_cost: 154.2,
    cost_per_conversation: 0.42,
    cost_per_booking: 3.1,
    avg_calls_per_day: 31,
    avg_duration_seconds: 142,
    cost_per_minute: 0.15,
    total_bookings: 41,
    avg_bookings_per_day: 3,
  },
};

const meta: Meta<typeof DailyStatsChart> = {
  title: '3-Organisms/Charts/DailyStatsChart',
  component: DailyStatsChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'El día a día de un módulo: las cifras del periodo, las llamadas con sus reservas y, en otra gráfica, lo que ha costado cada día. Si el módulo no hace reservas, no salen en ningún sitio. Trae sus tarjetas: va suelto en la página.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DailyStatsChart>;

export const ConReservas: Story = { name: 'Con reservas', args: { data } };

export const SinReservas: Story = {
  name: 'Sin reservas',
  args: { data: { ...data, totals: { ...data.totals, total_bookings: 0, cost_per_booking: null, avg_bookings_per_day: 0 } } },
};
