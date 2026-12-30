import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyButton } from '@autonexhub/react';

const meta: Meta<typeof CopyButton> = { title: 'Acciones/Button', component: CopyButton, tags: ['autodocs'] };
export default meta;
type Story = StoryObj<typeof CopyButton>;

/**
 * Copia y lo dice en el mismo sitio, sin aviso abajo. Junto al dato, solo el icono, y `label` dice qué copia. Con el texto a
 * la vista, el que cambia es el botón. Dentro de un campo, `size="icon-xs"`, como en «Formularios/Input».
 */
export const CopiarUnDato: Story = {
  name: 'CopyButton: junto al dato y con su texto',
  render: () => (
    <div className="flex flex-wrap items-center gap-6">
      <div className="flex items-center gap-1 text-sm">
        agenda@ejemplo.com
        <CopyButton value="agenda@ejemplo.com" label="Copiar el correo" />
      </div>
      <CopyButton value={'Usuario: recepcion\nClave: invitada'} size="sm">
        Copiar todo
      </CopyButton>
    </div>
  ),
};
