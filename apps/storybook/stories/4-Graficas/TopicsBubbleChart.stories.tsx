import type { Meta, StoryObj } from '@storybook/react-vite';
import { TopicsBubbleChart } from '@autonexhub/react';
import { inCard } from '../in-card';

const meta: Meta<typeof TopicsBubbleChart> = {
  title: 'Gráficas/EChart',
  component: TopicsBubbleChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'De qué se habla: cuanto más grande la burbuja, más conversaciones. Donde el nombre no cabe, sale al pasar el ratón. Con `zoomable` se acerca con la rueda o los botones y se mueve arrastrando.',
      },
    },
  },
  decorators: [inCard('Temas principales', { width: 'max-w-lg' })],
};
export default meta;
type Story = StoryObj<typeof TopicsBubbleChart>;

export const TopicsBubbleChartTemas: Story = {
  name: 'TopicsBubbleChart: temas',
  args: {
    data: [
      { name: 'Citas', count: 150 },
      { name: 'Horarios', count: 80 },
      { name: 'Precios', count: 65 },
      { name: 'Ubicación', count: 45 },
      { name: 'Servicios', count: 40 },
      { name: 'Cancelaciones', count: 25 },
    ],
  },
};

export const TopicsBubbleChartMuchos: Story = {
  name: 'TopicsBubbleChart: muchos, con zoom',
  args: {
    zoomable: true,
    height: 400,
    data: [
      { name: 'Citas médicas', count: 120 },
      { name: 'Horarios disponibles', count: 95 },
      { name: 'Precios y tarifas', count: 85 },
      { name: 'Cómo llegar', count: 70 },
      { name: 'Reprogramación de citas', count: 60 },
      { name: 'Cancelaciones', count: 50 },
      { name: 'Seguros médicos', count: 40 },
      { name: 'Resultados', count: 35 },
      { name: 'Especialistas', count: 30 },
      { name: 'Urgencias', count: 20 },
      { name: 'Aparcamiento', count: 12 },
      { name: 'Facturas', count: 8 },
    ],
  },
};
