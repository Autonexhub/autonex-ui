import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldGroup, FieldLabel, SearchField } from '@autonexhub/react';
import { opened } from '../open-story';

/** El `Combobox` ya montado para un formulario: una lista de opciones, la elegida y qué hacer al cambiarla. */
const meta: Meta<typeof SearchField> = {
  title: 'Formularios/Combobox',
  component: SearchField,
  tags: ['autodocs'],
  parameters: { controls: { include: ['placeholder', 'emptyText', 'clearable', 'clearLabel', 'disabled'] } },
};
export default meta;
type Story = StoryObj<typeof SearchField>;

const SERVICES = [
  { value: '1', label: 'Fisioterapia', hint: '45 €' },
  { value: '2', label: 'Nutrición', hint: '60 €' },
  { value: '3', label: 'Pilates', hint: 'Sin plazas', disabled: true },
  { value: '4', label: 'Podología', hint: '38 €' },
  { value: '5', label: 'Yoga', hint: '12 €' },
];

function Example({ value: initial, ...props }: Partial<ComponentProps<typeof SearchField>>) {
  const [value, setValue] = useState(initial ?? null);
  return <SearchField options={SERVICES} {...props} value={value} onChange={setValue} />;
}

/** Al final de cada opción, en gris, lo que ayuda a elegirla o por qué no se puede. */
export const SearchFieldLista: Story = {
  ...opened('300px'),
  name: 'SearchField: lista',
  args: { placeholder: 'Elige un servicio' },
  render: (args) => (
    <div className="w-72">
      <Example {...args} aria-label="Servicio" />
    </div>
  ),
};

/** Con `clearable` se puede quitar lo elegido. */
export const SearchFieldConValor: Story = {
  name: 'SearchField: con valor',
  render: () => (
    <FieldGroup className="w-72">
      <Field>
        <FieldLabel htmlFor="servicio">Servicio</FieldLabel>
        <Example id="servicio" value="1" clearable clearLabel="Quitar el servicio" />
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="antes">Servicio de la última cita</FieldLabel>
        <Example id="antes" value="5" disabled />
      </Field>
    </FieldGroup>
  ),
};
