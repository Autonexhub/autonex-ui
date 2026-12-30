import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart, Button, ChartCard } from '@autonexhub/react';

/** Una gráfica en su tarjeta: el título lo pone ella, porque las gráficas no llevan. La página entera, en «Estructura/MetricsPage». */
const meta: Meta<typeof ChartCard> = {
  title: 'Datos/Card',
  component: ChartCard,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  argTypes: { action: { control: false }, children: { control: false } },
};
export default meta;
type Story = StoryObj<typeof ChartCard>;

const DAYS = [['Lun', 31], ['Mar', 28], ['Mié', 35], ['Jue', 41], ['Vie', 38], ['Sáb', 12], ['Dom', 8]].map(([day, calls]) => ({ day, calls }));

export const ChartCardConAccion: Story = {
  name: 'ChartCard: con acción',
  args: {
    title: 'Llamadas al día',
    description: 'Esta semana',
    action: (
      <Button variant="outline" size="sm">
        Exportar
      </Button>
    ),
    children: <BarChart label="Llamadas al día" height={200} data={DAYS} index="day" series={[{ key: 'calls', label: 'Llamadas' }]} />,
  },
  render: (args) => (
    <div className="max-w-xl">
      <ChartCard {...args} />
    </div>
  ),
};
