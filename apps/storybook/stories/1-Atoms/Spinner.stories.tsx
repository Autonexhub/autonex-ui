import type { Meta, StoryObj } from '@storybook/react';
import { Badge, Button, Spinner } from '@autonexhub/react';

/** Una acción en marcha: guardar, enviar, sincronizar. Mientras carga una pantalla o una lista, `Skeleton`. */
const meta: Meta<typeof Spinner> = {
  title: '1-Atoms/Spinner',
  component: Spinner,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Spinner>;

/** Con texto al lado, `aria-hidden`: el texto ya lo dice. */
export const EnBotonYEtiqueta: Story = {
  name: 'En un botón y en una etiqueta',
  render: () => (
    <div className="flex items-center gap-4">
      <Button disabled>
        <Spinner aria-hidden data-icon="inline-start" /> Guardando
      </Button>
      <Button variant="outline" size="icon" disabled aria-label="Guardando">
        <Spinner aria-hidden />
      </Button>
      <Badge variant="secondary">
        <Spinner aria-hidden data-icon="inline-start" /> Sincronizando
      </Badge>
    </div>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner className="size-3" />
      <Spinner />
      <Spinner className="size-6" />
    </div>
  ),
};
