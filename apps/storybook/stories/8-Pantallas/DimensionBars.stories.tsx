import type { Meta, StoryObj } from '@storybook/react-vite';
import { DimensionBars } from '@autonexhub/react';

const meta: Meta<typeof DimensionBars> = {
  title: 'Pantallas de Marta/FindingCard',
  component: DimensionBars,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'La nota de cada dimensión, de 0 a 100: en verde desde `threshold` (70), en ámbar hasta 20 puntos menos y en rojo por debajo. Una sin nota dice «Sin evaluar», nunca 0. Sobre `Field` y `Progress`.',
      },
    },
  },
  decorators: [(S) => <div className="w-full max-w-md"><S /></div>],
};
export default meta;

export const DimensionBarsNotas: StoryObj<typeof DimensionBars> = {
  name: 'DimensionBars',
  args: { values: { ve: 86, pr: 62.5, co: 42, te: null }, showWeights: true },
};
