import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldDescription, FieldGroup, FieldLabel, VariableField } from '@autonexhub/react';

const meta: Meta<typeof VariableField> = { title: 'Formularios/Input', component: VariableField, tags: ['autodocs'] };
export default meta;
type Story = StoryObj<typeof VariableField>;

const DATA = [
  { id: 'nombre', label: 'Nombre', hint: 'Lucía', group: 'Contacto' },
  { id: 'telefono', label: 'Teléfono', hint: '600 111 222', group: 'Contacto' },
  { id: 'fecha', label: 'Fecha', hint: '14 de enero', group: 'Cita' },
  { id: 'centro', label: 'Centro', hint: 'Castellana', group: 'Cita' },
];

function Message() {
  const [subject, setSubject] = useState('Tu cita del {{fecha}}');
  const [body, setBody] = useState('Hola, {{nombre}}:\nTe esperamos el {{fecha}} en {{centro}}.');
  return (
    <FieldGroup className="w-96 max-w-full">
      <Field>
        <FieldLabel htmlFor="asunto">Asunto</FieldLabel>
        <VariableField id="asunto" value={subject} onChange={setSubject} options={DATA} labels={{ insert: 'Insertar un dato en el asunto' }} />
      </Field>
      <Field>
        <FieldLabel htmlFor="mensaje">Mensaje</FieldLabel>
        <VariableField id="mensaje" multiline value={body} onChange={setBody} options={DATA} aria-describedby="mensaje-ayuda" labels={{ insert: 'Insertar un dato en el mensaje' }} />
        <FieldDescription id="mensaje-ayuda">Lo que va entre llaves se rellena con los datos de cada contacto.</FieldDescription>
      </Field>
    </FieldGroup>
  );
}

/** Un texto con datos que se rellenan solos. El dato se elige con el botón de las llaves y entra donde está el cursor. */
export const VariableFieldMensaje: Story = { name: 'VariableField: con datos que se rellenan solos', render: () => <Message /> };
