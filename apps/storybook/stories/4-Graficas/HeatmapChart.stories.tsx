import type { Meta, StoryObj } from '@storybook/react-vite';
import { HeatmapChart } from '@autonexhub/react';
import { inCard } from '../in-card';

const meta: Meta<typeof HeatmapChart> = {
  title: 'Gráficas/EChart',
  component: HeatmapChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: { description: { component: 'Cuándo pasa algo: los días en filas, las horas en columnas y más color donde hay más. La escala va debajo y la cifra de cada casilla, en el globo.' } },
  },
};
export default meta;
type Story = StoryObj<typeof HeatmapChart>;

export const HeatmapChartActividad: Story = {
  name: 'HeatmapChart',
  decorators: [inCard('Actividad por día y hora')],
  args: {
    label: 'Llamadas por día de la semana y hora',
    columns: Array.from({ length: 12 }, (_, i) => `${i + 8} h`),
    rows: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    values: [
      [8, 18, 34, 46, 52, 49, 33, 18, 10, 9, 9, 11],
      [16, 17, 33, 46, 52, 48, 38, 16, 9, 8, 7, 9],
      [15, 24, 33, 44, 51, 47, 37, 24, 8, 6, 6, 8],
      [14, 22, 37, 42, 48, 45, 36, 22, 17, 5, 5, 6],
      [11, 21, 37, 48, 47, 43, 35, 21, 15, 13, 2, 4],
      [6, 11, 18, 24, 31, 18, 15, 11, 9, 9, 11, 2],
      [4, 9, 16, 22, 28, 25, 13, 9, 8, 7, 8, 11],
    ],
  },
};
