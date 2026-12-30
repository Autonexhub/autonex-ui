import type { Meta, StoryObj } from '@storybook/react-vite';
import { InfoTip, TooltipProvider } from '@autonexhub/react';

const meta: Meta<typeof InfoTip> = {
  title: 'Avisos y ventanas/Tooltip',
  component: InfoTip,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'La «i» que explica qué significa un nombre o una cifra. Va pegada al texto y, si no hay nada que explicar, no se pinta. ' +
          'Solo para definiciones: lo que haga falta saber para entender la pantalla se escribe a la vista. Necesita un `TooltipProvider` por encima.',
      },
    },
  },
  decorators: [
    (Story) => (
      <TooltipProvider>
        <Story />
      </TooltipProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof InfoTip>;

export const InfoTipJuntoAUnNombre: Story = {
  name: 'InfoTip',
  render: () => (
    <p className="flex items-center gap-1 text-sm">
      Días medios de cobro
      <InfoTip label="Qué es Días medios de cobro">Días que pasan, de media, desde que se emite una factura hasta que se cobra.</InfoTip>
    </p>
  ),
};
