import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Spinner } from '@autonexhub/react';

/** Una acción en marcha: guardar, enviar, sincronizar. Mientras carga una pantalla o una lista, `Skeleton`. */
const meta: Meta<typeof Spinner> = {
  title: 'Avisos y ventanas/Skeleton',
  component: Spinner,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Spinner>;

/** Con texto al lado, `aria-hidden`: el texto ya lo dice. En un botón, igual: está en «Button». */
export const SpinnerEnUnaEtiqueta: Story = {
  name: 'Spinner: en una etiqueta',
  render: () => (
    <div className="flex items-center gap-4">
      <Badge variant="secondary">
        <Spinner aria-hidden data-icon="inline-start" /> Sincronizando
      </Badge>
    </div>
  ),
};

export const SpinnerTamanos: Story = {
  name: 'Spinner: tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="size-3" />
      <Spinner />
      <Spinner className="size-6" />
    </div>
  ),
};
