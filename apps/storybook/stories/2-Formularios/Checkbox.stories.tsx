import type { Meta, StoryObj } from '@storybook/react-vite';
import { Checkbox, Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from '@autonexhub/react';

/** Marcar una o varias opciones. Para encender o apagar algo al momento, `Switch`. */
const meta: Meta<typeof Checkbox> = {
  title: 'Formularios/Checkbox',
  component: Checkbox,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Checkbox>;

/** A medias (`checked="indeterminate"`) quiere decir que dentro hay algo marcado, pero no todo. */
export const Estados: Story = {
  render: () => (
    <FieldGroup data-slot="checkbox-group" className="w-72">
      <Field orientation="horizontal">
        <Checkbox id="ninguna" />
        <FieldLabel htmlFor="ninguna">Sin marcar</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="algunas" checked="indeterminate" />
        <FieldLabel htmlFor="algunas">A medias</FieldLabel>
      </Field>
      <Field orientation="horizontal">
        <Checkbox id="todas" defaultChecked />
        <FieldLabel htmlFor="todas">Marcada</FieldLabel>
      </Field>
      <Field orientation="horizontal" data-disabled>
        <Checkbox id="incluida" checked disabled />
        <FieldLabel htmlFor="incluida">Siempre incluida</FieldLabel>
      </Field>
    </FieldGroup>
  ),
};

export const ConExplicacion: Story = {
  name: 'Con explicación',
  render: () => (
    <Field orientation="horizontal" className="w-80">
      <Checkbox id="consentimiento" defaultChecked />
      <FieldContent>
        <FieldLabel htmlFor="consentimiento">Quiere recibir avisos</FieldLabel>
        <FieldDescription>Ha dado su permiso para que le escribamos por WhatsApp.</FieldDescription>
      </FieldContent>
    </Field>
  ),
};
