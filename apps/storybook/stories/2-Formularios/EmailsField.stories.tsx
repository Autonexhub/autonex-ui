import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { EmailsField, Field, FieldDescription, FieldLabel, type EmailsFieldOption } from '@autonexhub/react';
import { opened } from '../open-story';

/** Varios correos en un campo. Se escriben de uno en uno, con una coma o con Intro, o se pegan todos a la vez. */
const meta: Meta<typeof EmailsField> = { title: 'Formularios/Combobox', component: EmailsField, tags: ['autodocs'], parameters: { layout: 'padded' } };
export default meta;
type Story = StoryObj<typeof EmailsField>;

const TEAM: EmailsFieldOption[] = [
  { id: 'departamento:1', label: 'Recepción', hint: 'recepcion@ejemplo.com', group: 'Departamentos' },
  { id: 'departamento:2', label: 'Mantenimiento', hint: 'sin correo', group: 'Departamentos', disabled: true },
  { id: 'persona:7', label: 'Lucía Ferrer', hint: 'lucia@ejemplo.com', group: 'Personas' },
  { id: 'persona:9', label: 'Marc Vidal', hint: 'marc@ejemplo.com', group: 'Personas' },
];

function Recipients({ start, options }: { start: string[]; options?: EmailsFieldOption[] }) {
  const [value, setValue] = useState(start);
  return (
    <Field className="w-96 max-w-full">
      <FieldLabel htmlFor="avisar">Avisar a</FieldLabel>
      <EmailsField id="avisar" value={value} onChange={setValue} options={options} aria-describedby="avisar-ayuda" />
      <FieldDescription id="avisar-ayuda">Reciben un correo cuando alguien crea una incidencia.</FieldDescription>
    </Field>
  );
}

/** Con `options`, también se eligen personas y departamentos por su nombre. */
export const EmailsFieldEquipo: Story = {
  ...opened('440px'),
  name: 'EmailsField: el equipo y otros correos',
  render: () => <Recipients start={['departamento:1', 'direccion@ejemplo.com']} options={TEAM} />,
};

/** Lo que no es un correo se queda escrito, con su error, para arreglarlo ahí mismo. */
export const EmailsFieldConError: Story = {
  name: 'EmailsField: con uno mal escrito',
  render: () => <Recipients start={['ana@ejemplo.com']} />,
  parameters: { docs: { story: { autoplay: true } } },
  play: ({ canvasElement }) => {
    const input = canvasElement.querySelector('input')!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'marc.ejemplo.com');
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
    input.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  },
};
