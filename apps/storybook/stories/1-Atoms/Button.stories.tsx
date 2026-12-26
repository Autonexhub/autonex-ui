import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '@autonexhub/react';
import { DownloadSimple, Plus, Trash } from '@phosphor-icons/react';

const meta: Meta<typeof Button> = {
  title: '1-Atoms/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'outline', 'ghost', 'destructive', 'link'],
      description: 'Estilo visual del botón',
    },
    size: {
      control: 'select',
      options: ['default', 'sm', 'icon'],
      description: 'Tamaño del botón',
    },
    disabled: {
      control: 'boolean',
    },
    asChild: {
      control: 'boolean',
      description: 'Se renderiza como el elemento hijo (para enlaces)',
    },
  },
  parameters: {
    docs: {
      description: {
        component: 'El original de shadcn/ui, sin variantes nuestras. Un solo botón `default` (negro) por bloque: la acción principal. El resto, `outline` o `ghost`; `destructive` solo para borrar. Tamaños que usamos: `default`, `sm` en barras y tablas, e `icon`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Default: Story = {
  name: 'Por defecto',
  args: {
    children: 'Botón',
    variant: 'default',
  },
};

export const AllVariants: Story = {
  name: 'Variantes',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Guardar</Button>
      <Button variant="outline">Cancelar</Button>
      <Button variant="ghost">Más</Button>
      <Button variant="destructive">Borrar</Button>
      <Button variant="link">Enlace</Button>
    </div>
  ),
};

export const AllSizes: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Por defecto</Button>
      <Button size="sm">Pequeño</Button>
      <Button size="icon" aria-label="Añadir"><Plus /></Button>
    </div>
  ),
};

export const WithIcons: Story = {
  name: 'Con icono',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button><Plus data-icon="inline-start" /> Crear</Button>
      <Button variant="outline"><DownloadSimple data-icon="inline-start" /> Exportar</Button>
      <Button variant="destructive"><Trash data-icon="inline-start" /> Eliminar</Button>
    </div>
  ),
};

export const Disabled: Story = {
  name: 'Desactivado',
  args: { children: 'Guardar', disabled: true },
};
