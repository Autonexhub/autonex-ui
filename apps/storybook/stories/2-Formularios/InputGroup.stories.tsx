import type { Meta, StoryObj } from '@storybook/react';
import { Copy, MagnifyingGlass } from '@phosphor-icons/react';
import {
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

export const InputGroupConBoton: Story = {
  name: 'InputGroup: con un botón',
  render: () => (
    <InputGroup className="w-80">
      <InputGroupInput readOnly value="https://reservas.ejemplo.com/centro" aria-label="Enlace para reservar" />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" aria-label="Copiar el enlace">
          <Copy />
        </InputGroupButton>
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
