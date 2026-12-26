import type { Meta, StoryObj } from '@storybook/react';
import { Copy, MagnifyingGlass } from '@phosphor-icons/react';
import {
  Field,
  FieldError,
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
  title: '2-Molecules/InputGroup',
  component: InputGroup,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof InputGroup>;

export const Buscador: Story = {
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

export const PrefijoConError: Story = {
  name: 'Con prefijo y error',
  render: () => (
    <Field data-invalid className="w-80">
      <FieldLabel htmlFor="movil">Móvil</FieldLabel>
      <InputGroup>
        <InputGroupInput id="movil" type="tel" defaultValue="61234" aria-invalid />
        <InputGroupAddon>
          <InputGroupText>+34</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <FieldError>Faltan cifras: escribe las nueve.</FieldError>
    </Field>
  ),
};

export const ConBoton: Story = {
  name: 'Con un botón',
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
export const TextoLargo: Story = {
  name: 'Con texto largo',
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
