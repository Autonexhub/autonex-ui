import type { Meta, StoryObj } from '@storybook/react';
import { DonutChart } from '@autonexhub/react';
import { inCard } from '../in-card';

const meta: Meta<typeof DonutChart> = {
  title: '3-Organisms/Charts/DonutChart',
  component: DonutChart,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: 'Cómo se reparte un total, de dos a seis partes. El nombre y el porcentaje de cada una van escritos al lado, y su cifra sale en el globo.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof DonutChart>;

export const Reparto: Story = {
  decorators: [inCard('Coste por servicio')],
  args: {
    label: 'Coste de octubre por servicio',
    data: [
      { label: 'Voz', value: 642 },
      { label: 'Modelos', value: 388 },
      { label: 'WhatsApp', value: 175 },
      { label: 'Teléfono', value: 96 },
      { label: 'Correo', value: 41 },
    ],
    formatValue: (value) => `${value} €`,
    children: (
      <>
        <span className="text-2xl font-semibold tabular-nums">1.342 €</span>
        <span className="text-xs text-muted-foreground">en octubre</span>
      </>
    ),
  },
};
