import type { Meta, StoryObj } from '@storybook/react';
import { ConversationOutcomeChart } from '@autonexhub/react';
import { inCard } from '../in-card';

const descriptions: Record<string, string> = {
  'Reserva confirmada': 'El agente ha hecho la reserva.',
  'Abandono rápido': 'Ha colgado antes de 15 segundos.',
};

const meta: Meta<typeof ConversationOutcomeChart> = {
  title: '3-Organisms/Charts/ConversationOutcomeChart',
  component: ConversationOutcomeChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Cómo acaban las conversaciones, de lo que más pasa a lo que menos. Al pasar el ratón sale qué parte del total es y qué quiere decir (`getDescription`). Cuando los nombres no caben debajo, las barras se tumban.',
      },
    },
  },
  decorators: [inCard('Resultado de las conversaciones')],
  args: {
    data: [
      { label: 'Consulta sin reserva', count: 70 },
      { label: 'Reserva confirmada', count: 95 },
      { label: 'Pasada a una persona', count: 40 },
      { label: 'Abandono rápido', count: 30 },
      { label: 'Sin respuesta', count: 15 },
    ],
    total: 250,
    getDescription: (label) => descriptions[label],
  },
};
export default meta;
type Story = StoryObj<typeof ConversationOutcomeChart>;

export const Resultados: Story = {};

export const Cargando: Story = { args: { loading: true } };
