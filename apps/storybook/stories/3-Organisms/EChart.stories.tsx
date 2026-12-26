import type { Meta, StoryObj } from '@storybook/react';
import { EChart } from '@autonexhub/react';
import { RadarChart } from 'echarts/charts';
import { RadarComponent } from 'echarts/components';
import { use } from 'echarts/core';
import { inCard } from '../in-card';

// Lo que no traen las gráficas de la librería lo añade quien lo usa.
use([RadarChart, RadarComponent]);

const meta: Meta<typeof EChart> = {
  title: '3-Organisms/Charts/EChart',
  component: EChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Cualquier otra gráfica de [ECharts](https://echarts.apache.org/examples/en/index.html), con el tema de Autonex ya puesto. Antes de usarla, mira si sirve `AreaChart`, `BarChart`, `DonutChart` o `HeatmapChart`. Los colores de las opciones pueden ser los del tema, como `var(--chart-1)`: cambian solos en oscuro. Un tipo nuevo se registra una vez con `use`, de `echarts/core`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof EChart>;

export const Radar: Story = {
  name: 'Otro tipo: radar',
  decorators: [inCard('Calidad por criterio')],
  args: {
    label: 'Nota media de cada criterio de calidad, sobre 100',
    height: 320,
    option: {
      tooltip: { trigger: 'item' },
      radar: {
        indicator: ['Saludo', 'Datos correctos', 'Resolución', 'Tono', 'Cierre'].map((name) => ({ name, max: 100 })),
        // Cada palabra en su línea: en un móvil, «Datos correctos» no cabe al lado.
        axisName: { color: 'var(--muted-foreground)', lineHeight: 14, formatter: (name = '') => name.replace(' ', '\n') },
        splitArea: { show: false },
        splitLine: { lineStyle: { color: 'var(--border)' } },
        axisLine: { lineStyle: { color: 'var(--border)' } },
      },
      series: { type: 'radar', data: [{ name: 'Noviembre', value: [92, 84, 71, 95, 88] }], areaStyle: { opacity: 0.15 }, symbolSize: 8 },
    },
  },
};
