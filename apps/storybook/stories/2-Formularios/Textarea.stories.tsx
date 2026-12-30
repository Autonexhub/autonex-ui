import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, Textarea } from '@autonexhub/react';

/** Un campo de varias líneas: crece con lo que se escribe. Con botones dentro, `InputGroupTextarea`. */
const meta: Meta<typeof Textarea> = {
  title: 'Formularios/Input',
  component: Textarea,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Textarea>;

export const TextareaEstados: Story = {
  name: 'Textarea',
  render: () => (
    <FieldGroup className="w-80">
      <Field>
        <FieldLabel htmlFor="nota">Nota interna</FieldLabel>
        <Textarea id="nota" placeholder="Ej.: prefiere que le llamen por la tarde" />
        <FieldDescription>Solo la ve el equipo, nunca el cliente.</FieldDescription>
      </Field>
      <Field data-invalid>
        <FieldLabel htmlFor="motivo">Motivo de la baja</FieldLabel>
        <Textarea id="motivo" placeholder="Ej.: se cambia de ciudad" aria-invalid />
        <FieldError>Escribe el motivo.</FieldError>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="resumen">Resumen de la llamada</FieldLabel>
        <Textarea id="resumen" defaultValue="Ha cambiado su cita al jueves a las 10:00." disabled />
      </Field>
    </FieldGroup>
  ),
};
