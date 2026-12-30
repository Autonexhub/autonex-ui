import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button, Spinner } from '@autonexhub/react';
import { DownloadSimple, Plus, Trash } from '@phosphor-icons/react';

/**
 * Un solo botón negro (`default`) por bloque: la acción principal. El resto, `outline` o `ghost`; `destructive`, solo para
 * eliminar. El texto es un verbo: «Guardar», «Eliminar», nunca «Aceptar».
 */
const meta: Meta<typeof Button> = {
  title: 'Acciones/Button',
  component: Button,
  tags: ['autodocs'],
  argTypes: {
    variant: { control: 'select', options: ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link'] },
    size: { control: 'select', options: ['default', 'xs', 'sm', 'lg', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'] },
    asChild: { control: false, description: 'Pone el diseño del botón en lo que lleva dentro, por ejemplo un enlace' },
  },
};
export default meta;
type Story = StoryObj<typeof Button>;

export const Variantes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>Guardar</Button>
      <Button variant="outline">Cancelar</Button>
      <Button variant="secondary">Duplicar</Button>
      <Button variant="ghost">Más opciones</Button>
      <Button variant="destructive">Eliminar</Button>
      <Button variant="link">Ver la ayuda</Button>
    </div>
  ),
};

/** `default` casi siempre; `sm` en barras y tablas. Un botón de solo icono lleva `aria-label` y `Tooltip`. */
export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button size="lg">Grande</Button>
      <Button>Normal</Button>
      <Button size="sm">Pequeño</Button>
      <Button size="icon" aria-label="Añadir">
        <Plus />
      </Button>
      <Button size="icon-sm" aria-label="Añadir">
        <Plus />
      </Button>
    </div>
  ),
};

/** El icono lleva `data-icon`, que ajusta el hueco. Mientras se guarda, `Spinner` y desactivado. */
export const ConIcono: Story = {
  name: 'Con icono, cargando y desactivado',
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button>
        <Plus data-icon="inline-start" /> Crear
      </Button>
      <Button variant="outline">
        <DownloadSimple data-icon="inline-start" /> Exportar
      </Button>
      <Button variant="destructive">
        <Trash data-icon="inline-start" /> Eliminar
      </Button>
      <Button disabled>
        <Spinner aria-hidden data-icon="inline-start" /> Guardando
      </Button>
      <Button variant="outline" disabled>
        Sin permiso
      </Button>
    </div>
  ),
};
