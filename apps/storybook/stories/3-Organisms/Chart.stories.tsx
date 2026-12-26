import type { Meta, StoryObj } from '@storybook/react';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@autonexhub/react';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { inCard } from '../in-card';

const meta: Meta<typeof ChartContainer> = {
  title: '3-Organisms/Charts/Chart',
  component: ChartContainer,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'El original de shadcn/ui, que va sobre Recharts. Es para las pantallas que ya lo usan: una gráfica nueva sale de `AreaChart`, `BarChart`, `DonutChart`, `HeatmapChart` o `EChart`, que comparten tema, globo y leyenda.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ChartContainer>;

const config = {
  calls: { label: 'Llamadas', color: 'var(--chart-1)' },
  messages: { label: 'Mensajes', color: 'var(--chart-2)' },
} satisfies ChartConfig;

const data = [
  { month: 'Ene', calls: 186, messages: 80 },
  { month: 'Feb', calls: 305, messages: 200 },
  { month: 'Mar', calls: 237, messages: 120 },
  { month: 'Abr', calls: 73, messages: 190 },
  { month: 'May', calls: 209, messages: 130 },
  { month: 'Jun', calls: 214, messages: 140 },
];

export const Barras: Story = {
  decorators: [inCard('Llamadas y mensajes por mes')],
  render: () => (
    <ChartContainer config={config} className="h-72 w-full">
      <BarChart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="month" tickLine={false} tickMargin={10} axisLine={false} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="calls" fill="var(--color-calls)" radius={4} />
        <Bar dataKey="messages" fill="var(--color-messages)" radius={4} />
      </BarChart>
    </ChartContainer>
  ),
};
