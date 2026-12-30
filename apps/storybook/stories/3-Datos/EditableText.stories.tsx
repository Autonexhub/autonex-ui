import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { CopyButton, DataLink, DataList, DataRow, EditableText, TooltipProvider, formatMoney } from '@autonexhub/react';

/**
 * Un texto que se cambia en su sitio, sin abrir un formulario: se pulsa, se escribe y se guarda con Intro o al salir. Con
 * Escape se queda como estaba. Lo que se elige de una lista se cambia igual, con `PropSelect` o `DatePicker`.
 */
const meta: Meta<typeof EditableText> = {
  title: 'Datos/Item',
  component: EditableText,
  tags: ['autodocs'],
  decorators: [(Story) => <TooltipProvider><Story /></TooltipProvider>],
};
export default meta;
type Story = StoryObj<typeof EditableText>;

function Contact() {
  const [name, setName] = useState<string | null>('Anna Puig');
  const [phone, setPhone] = useState<string | null>('600 111 222');
  const [amount, setAmount] = useState<string | null>('1250');
  const [job, setJob] = useState<string | null>(null);
  return (
    <DataList className="w-96 max-w-full">
      <DataRow label="Nombre">
        <EditableText value={name} onSave={setName} required ariaLabel="Cambiar el nombre" />
      </DataRow>
      <DataRow label="Teléfono">
        <EditableText value={phone} onSave={setPhone} pencil type="tel" ariaLabel="Cambiar el teléfono">
          <DataLink href={`tel:${phone}`}>{phone}</DataLink>
          <CopyButton value={phone ?? ''} label="Copiar el teléfono" />
        </EditableText>
      </DataRow>
      <DataRow label="Importe">
        <EditableText value={amount} onSave={setAmount} type="number" ariaLabel="Cambiar el importe">
          {formatMoney(Number(amount), 'EUR')}
        </EditableText>
      </DataRow>
      <DataRow label="Cargo">
        <EditableText value={job} onSave={setJob} placeholder="Ej.: directora" ariaLabel="Cambiar el cargo" />
      </DataRow>
    </DataList>
  );
}

/** Si el dato ya lleva a otro sitio, como un teléfono, lo cambia un lápiz a su lado (`pencil`). */
export const EditableTextFicha: Story = { name: 'EditableText: se cambia en su sitio', render: () => <Contact /> };

/** Si no se ha podido guardar, dice por qué y lo escrito se queda para corregirlo. */
export const EditableTextError: Story = {
  name: 'EditableText: si no se puede guardar',
  parameters: { docs: { story: { autoplay: true, inline: false, height: '140px' } } },
  render: () => (
    <DataList className="w-96 max-w-full">
      <DataRow label="Correo">
        <EditableText
          value="anna.puig@ejemplo.com"
          ariaLabel="Cambiar el correo"
          onSave={async () => {
            throw new Error('Ya hay otro contacto con este correo');
          }}
        />
      </DataRow>
    </DataList>
  ),
  play: async ({ canvasElement }) => {
    canvasElement.querySelector('button')!.click();
    await new Promise((done) => setTimeout(done, 50));
    const input = canvasElement.querySelector('input')!;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'recepcion@ejemplo.com');
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText' }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
  },
};
