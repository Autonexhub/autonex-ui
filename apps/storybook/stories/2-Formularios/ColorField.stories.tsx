import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ColorField, Field, FieldDescription, FieldLabel } from '@autonexhub/react';

const meta: Meta<typeof ColorField> = { title: 'Formularios/Input', component: ColorField, tags: ['autodocs'] };
export default meta;
type Story = StoryObj<typeof ColorField>;

function Brand() {
  const [color, setColor] = useState('#0f766e');
  return (
    <Field className="w-80">
      <FieldLabel htmlFor="marca">Color de los correos</FieldLabel>
      <ColorField id="marca" value={color} onChange={setColor} placeholder="#2563eb" aria-describedby="marca-ayuda" />
      <FieldDescription id="marca-ayuda">El de los botones y los enlaces. Vacío, el azul de siempre.</FieldDescription>
    </Field>
  );
}

/** Un color cualquiera: se escribe su código o se elige en la muestra. Si se escribe a medias («fa0»), se completa al salir. */
export const ColorFieldMarca: Story = { name: 'ColorField: el color de una marca', render: () => <Brand /> };
