import type { Meta, StoryObj } from '@storybook/react';
import { Badge, Button, Spinner } from '@autonexhub/react';

const meta: Meta<typeof Spinner> = {
  title: '1-Atoms/Spinner',
  component: Spinner,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Giro de carga para una acción en curso (guardar, enviar, sincronizar). Mientras carga una pantalla o una lista se usa Skeleton. Pasa el `aria-label` en castellano.',
      },
    },
  },
  args: { 'aria-label': 'Cargando' },
};
export default meta;
type Story = StoryObj<typeof Spinner>;

export const Default: Story = { name: 'Por defecto' };

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <Spinner aria-label="Cargando" className="size-3" />
      <Spinner aria-label="Cargando" />
      <Spinner aria-label="Cargando" className="size-6" />
      <Spinner aria-label="Cargando" className="size-8" />
    </div>
  ),
};

export const EnBotonYBadge: Story = {
  name: 'En un botón y en un badge',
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
