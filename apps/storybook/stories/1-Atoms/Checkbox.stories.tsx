import type * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox, Label } from '@autonexhub/react';

const meta: Meta<typeof Checkbox> = {
  title: '1-Atoms/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
  argTypes: {
    checked: {
      control: 'boolean',
      description: 'Estado marcado (controlado)',
    },
    defaultChecked: {
      control: 'boolean',
      description: 'Estado marcado inicial (no controlado)',
    },
    disabled: {
      control: 'boolean',
      description: 'Deshabilita la casilla',
    },
    required: {
      control: 'boolean',
      description: 'Marca el campo como obligatorio en formularios',
    },
    onCheckedChange: {
      action: 'checkedChange',
      description: 'Se llama cuando cambia el estado marcado',
    },
  },
  parameters: {
    docs: {
      description: {
        component:
          'El original de shadcn/ui, siempre con su `Label`. A medias (`checked="indeterminate"`: hay algo marcado dentro, pero no todo) lleva un guion.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Checkbox>;

function Casilla({ id, texto, ...props }: { id: string; texto: string } & React.ComponentProps<typeof Checkbox>) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox id={id} {...props} />
      <Label htmlFor={id}>{texto}</Label>
    </div>
  );
}

export const Default: Story = {
  name: 'Por defecto',
  render: (args) => <Casilla id="condiciones" texto="Acepto los términos y condiciones" {...args} />,
};

export const TresEstados: Story = {
  name: 'Tres estados',
  render: () => (
    <div className="flex items-center gap-6">
      <Casilla id="ninguno" texto="Ninguno" checked={false} />
      <Casilla id="mezcla" texto="Mezcla" checked="indeterminate" />
      <Casilla id="todos" texto="Todos" checked />
    </div>
  ),
};

export const Disabled: Story = {
  name: 'Desactivada',
  render: () => (
    <div className="flex items-center gap-6">
      <Casilla id="sin-permiso" texto="Sin permiso" disabled />
      <Casilla id="siempre" texto="Siempre incluido" disabled checked />
    </div>
  ),
};
