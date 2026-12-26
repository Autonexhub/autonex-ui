import type { Meta, StoryObj } from '@storybook/react';
import { useState, type ComponentProps } from 'react';
import { DatePicker, Field, FieldLabel } from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta<typeof DatePicker> = {
  title: '2-Molecules/DatePicker',
  component: DatePicker,
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Elegir un día: `Popover` con `Calendar`. Siempre en lugar de un `<input type="date">`. El valor entra y sale como `YYYY-MM-DD`, en hora local. ' +
          'En un formulario va con `size="field"`, igual que un `Select`; en una ficha o una fila, sin caja (`inline`, por defecto).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

function Interactivo({ inicial = null, ...props }: { inicial?: string | null } & Partial<ComponentProps<typeof DatePicker>>) {
  const [value, setValue] = useState<string | null>(inicial);
  return <DatePicker value={value} onChange={setValue} {...props} />;
}

export const Campo: Story = {
  ...opened('420px'),
  name: 'En un formulario',
  render: () => (
    <div className="grid w-72 gap-4 sm:w-lg sm:grid-cols-2">
      <Field>
        <FieldLabel htmlFor="desde">Desde</FieldLabel>
        <Interactivo id="desde" size="field" />
      </Field>
      <Field>
        <FieldLabel htmlFor="vence">Vence</FieldLabel>
        <Interactivo id="vence" size="field" inicial="2026-11-01" clearable />
      </Field>
    </div>
  ),
};

export const EnFicha: Story = {
  name: 'En una ficha',
  render: () => (
    <div className="flex w-72 items-center justify-between text-sm">
      <span className="text-muted-foreground">Vencimiento</span>
      <Interactivo inicial="2026-11-01" clearable />
    </div>
  ),
};

export const ConLimites: Story = {
  name: 'Con días que no se pueden elegir',
  render: () => (
    <div className="w-56">
      <Interactivo size="field" inicial="2026-11-12" min="2026-11-05" max="2026-11-20" />
    </div>
  ),
};
