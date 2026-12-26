import type { Meta, StoryObj } from '@storybook/react';
import { AreaChart, formatNumber, type AreaChartProps } from '@autonexhub/react';
import { inCard } from '../in-card';

interface Day {
  day: string;
  phone?: number;
  whatsapp?: number;
  web?: number;
  spent?: number;
  forecast?: number;
}

const meta: Meta<AreaChartProps<Day>> = {
  title: '3-Organisms/Charts/AreaChart',
  component: AreaChart<Day>,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Cómo cambia algo con el tiempo. Una línea por serie, con los colores de la paleta en su orden o el que diga cada una. La leyenda enciende y apaga series, y con las flechas del teclado se recorre como con el ratón. Va dentro de una `Card`, que pone el título.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<AreaChartProps<Day>>;

export const Canales: Story = {
  decorators: [inCard('Conversaciones por canal')],
  args: {
    label: 'Conversaciones por canal, de lunes a domingo',
    index: 'day',
    series: [
      { key: 'phone', label: 'Teléfono' },
      { key: 'whatsapp', label: 'WhatsApp' },
      { key: 'web', label: 'Web' },
    ],
    data: [
      { day: 'Lun', phone: 45, whatsapp: 30, web: 14 },
      { day: 'Mar', phone: 52, whatsapp: 34, web: 18 },
      { day: 'Mié', phone: 48, whatsapp: 33, web: 16 },
      { day: 'Jue', phone: 60, whatsapp: 42, web: 24 },
      { day: 'Vie', phone: 55, whatsapp: 39, web: 21 },
      { day: 'Sáb', phone: 30, whatsapp: 22, web: 9 },
      { day: 'Dom', phone: 20, whatsapp: 15, web: 6 },
    ],
  },
};

export const Prevision: Story = {
  name: 'Previsión y objetivo',
  decorators: [inCard('Minutos del mes')],
  args: {
    label: 'Minutos gastados este mes y previsión hasta el día 30',
    index: 'day',
    series: [
      { key: 'spent', label: 'Gastados' },
      { key: 'forecast', label: 'Previsión', dashed: true, color: 'var(--chart-1)' },
    ],
    target: { value: 2000, label: 'Bono, 2.000 min' },
    marker: { index: '17', label: 'Hoy' },
    formatIndex: (day) => `${day} nov`,
    formatValue: (value) => `${formatNumber(value)} min`,
    formatAxis: formatNumber,
    data: Array.from({ length: 30 }, (_, i) => {
      const total = Math.round(58 * (i + 1) + 40 * Math.sin(i / 2));
      return { day: String(i + 1), spent: i <= 16 ? total : undefined, forecast: i >= 16 ? total : undefined };
    }),
  },
};
