import type { Meta, StoryObj } from '@storybook/react';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Input } from '@autonexhub/react';

/**
 * Un campo de una línea, siempre dentro de `Field` con su etiqueta. Con icono, prefijo o botón dentro, `InputGroup`; para
 * una fecha, `DatePicker`.
 */
const meta: Meta<typeof Input> = {
  title: 'Formularios/Input',
  component: Input,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Input>;

/** El error necesita las dos marcas: `data-invalid` en `Field` y `aria-invalid` en el campo. */
export const Estados: Story = {
  render: () => (
    <FieldGroup className="w-80">
      <Field>
        <FieldLabel htmlFor="correo">Correo electrónico</FieldLabel>
        <Input id="correo" type="email" placeholder="nombre@empresa.es" />
        <FieldDescription>Aquí te llegarán las facturas.</FieldDescription>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="web">Página web</FieldLabel>
        <Input id="web" type="url" defaultValue="gimnasionorte" aria-invalid />
        <FieldError>Le falta el final: .es, .com…</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="organizacion">Organización</FieldLabel>
        <Input id="organizacion" defaultValue="Gimnasio Norte" disabled />
      </Field>
      <Field>
        <FieldLabel htmlFor="logo">Logo</FieldLabel>
        <Input id="logo" type="file" />
      </Field>
    </FieldGroup>
  ),
};
