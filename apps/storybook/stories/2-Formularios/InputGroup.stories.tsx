import type { Meta, StoryObj } from '@storybook/react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import {
  CopyButton,
  Field,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  Kbd,
} from '@autonexhub/react';

/** Un campo con algo dentro: un icono, un prefijo, un atajo o un botón. Al pulsar en lo que lleva, se escribe en el campo. */
const meta: Meta<typeof InputGroup> = {
  title: 'Formularios/Input',
  component: InputGroup,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof InputGroup>;

export const InputGroupBuscador: Story = {
  name: 'InputGroup: buscador',
  render: () => (
    <InputGroup className="w-80">
      <InputGroupInput type="search" placeholder="Buscar conversaciones…" aria-label="Buscar" />
      <InputGroupAddon>
        <MagnifyingGlass />
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <Kbd>⌘K</Kbd>
      </InputGroupAddon>
    </InputGroup>
  ),
};

/** La unidad va dentro del campo: €, %, días o el prefijo de un teléfono. */
export const InputGroupConUnidad: Story = {
  name: 'InputGroup: con su unidad',
  render: () => (
    <Field className="w-80">
      <FieldLabel htmlFor="precio">Precio</FieldLabel>
      <InputGroup>
        <InputGroupInput id="precio" inputMode="decimal" defaultValue="35" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>€</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
    </Field>
  ),
};

/** Un enlace o una clave para llevárselo a otro sitio: se lee, no se escribe, y el botón lo copia. */
export const InputGroupConBoton: Story = {
  name: 'InputGroup: con un botón',
  render: () => (
    <InputGroup className="w-80">
      <InputGroupInput readOnly value="https://reservas.ejemplo.com" aria-label="Enlace para reservar" />
      <InputGroupAddon align="inline-end">
        <CopyButton size="icon-xs" value="https://reservas.ejemplo.com" label="Copiar el enlace" />
      </InputGroupAddon>
    </InputGroup>
  ),
};

/** Con `align="block-end"`, lo que lleva va debajo del texto. */
export const InputGroupTextoLargo: Story = {
  name: 'InputGroup: con texto largo',
  render: () => (
    <InputGroup className="w-96">
      <InputGroupTextarea placeholder="Escribe una respuesta…" aria-label="Respuesta" />
      <InputGroupAddon align="block-end">
        <InputGroupText>0 / 500</InputGroupText>
        <InputGroupButton variant="default" size="sm" className="ml-auto">
          Enviar
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  ),
};
