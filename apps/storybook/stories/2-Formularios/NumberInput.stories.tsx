import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldLabel, InputGroup, InputGroupAddon, InputGroupInput, InputGroupText, NumberInput } from '@autonexhub/react';

/** Un número o un importe, escrito como se lee en el resto de la app. Los puntos de los miles se ponen solos. */
const meta: Meta<typeof NumberInput> = { title: 'Formularios/Input', component: NumberInput, tags: ['autodocs'] };
export default meta;
type Story = StoryObj<typeof NumberInput>;

function Price() {
  const [price, setPrice] = useState('1250.5');
  return (
    <Field className="w-80">
      <FieldLabel htmlFor="precio">Precio</FieldLabel>
      <InputGroup>
        <NumberInput as={InputGroupInput} id="precio" value={price} onChange={setPrice} decimals={2} placeholder="0,00" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>€</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  );
}

/** La unidad va dentro del campo: €, %, días. */
export const NumberInputConUnidad: Story = { name: 'NumberInput: con su unidad', render: () => <Price /> };
