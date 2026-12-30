import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel, Switch } from '@autonexhub/react';

/** Enciende o apaga un ajuste al momento, sin botón de guardar. En un formulario que se guarda, `Checkbox`. */
const meta: Meta<typeof Switch> = {
  title: 'Formularios/Switch',
  component: Switch,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Switch>;

export const EnUnaListaDeAjustes: Story = {
  name: 'En una lista de ajustes',
  render: () => (
    <FieldGroup className="w-96">
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="resumen">Resumen diario</FieldLabel>
          <FieldDescription>Un correo cada mañana con lo que han hablado tus clientes.</FieldDescription>
        </FieldContent>
        <Switch id="resumen" defaultChecked />
      </Field>
      <Field orientation="horizontal">
        <FieldContent>
          <FieldLabel htmlFor="festivos">Atender en festivos</FieldLabel>
          <FieldDescription>El agente coge las llamadas también esos días.</FieldDescription>
        </FieldContent>
        <Switch id="festivos" />
      </Field>
      <Field orientation="horizontal" data-disabled>
        <FieldContent>
          <FieldLabel htmlFor="grabar">Grabar las llamadas</FieldLabel>
          <FieldDescription>Lo cambia el administrador de la organización.</FieldDescription>
        </FieldContent>
        <Switch id="grabar" defaultChecked disabled />
      </Field>
    </FieldGroup>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <Switch aria-label="Normal" defaultChecked />
      <Switch aria-label="Pequeño" size="sm" defaultChecked />
    </div>
  ),
};
