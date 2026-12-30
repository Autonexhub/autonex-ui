import type { Meta, StoryObj } from '@storybook/react-vite';
import { ConversionFunnelChart } from '@autonexhub/react';
import { inCard } from '../in-card';
import { opened } from '../open-story';

const meta: Meta<typeof ConversionFunnelChart> = {
  title: 'Gráficas/BarChart',
  component: ConversionFunnelChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Cuántos pasan de un paso al siguiente y cuántos se quedan por el camino. Con `dropoffs`, al pulsar entre dos pasos sale por qué se quedan.',
      },
    },
  },
  decorators: [inCard('Embudo de conversión', { width: 'max-w-lg' })],
  args: {
    data: [
      { step: 'Conversaciones', count: 500 },
      { step: 'Con interacción', count: 380 },
      { step: 'Con herramientas', count: 210 },
      { step: 'Reservas', count: 95 },
    ],
  },
};
export default meta;
type Story = StoryObj<typeof ConversionFunnelChart>;

export const ConversionFunnelChartEmbudo: Story = { name: 'ConversionFunnelChart: embudo', };

export const ConversionFunnelChartMotivos: Story = {
  name: 'ConversionFunnelChart: por qué se quedan',
  ...opened('560px'),
  args: {
    dropoffs: {
      total_to_interaction: { 'Colgó antes de hablar': 70, 'Sin respuesta': 50 },
      interaction_to_tools: { 'Solo consulta': 120, 'Pasada a una persona': 50 },
      tools_to_booking: { 'Sin hueco libre': 70, 'Lo deja a medias': 45 },
    },
  },
};
