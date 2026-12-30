import type { Meta, StoryObj } from '@storybook/react-vite';
import { LoadError } from '@autonexhub/react';

/** Algo que no ha cargado: ocupa el sitio de lo que falta y deja volver a probar. */
const meta: Meta<typeof LoadError> = {
  title: 'Avisos y ventanas/Alert',
  component: LoadError,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof LoadError>;

export const LoadErrorConReintentar: Story = {
  name: 'LoadError: con «Reintentar»',
  args: {
    title: 'No se han podido cargar las métricas',
    description: 'El servidor ha tardado demasiado en responder.',
    onRetry: () => undefined,
  },
  render: (args) => (
    <div className="max-w-md">
      <LoadError {...args} />
    </div>
  ),
};
