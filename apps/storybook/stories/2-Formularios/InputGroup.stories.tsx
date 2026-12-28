import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import { EyeIcon, EyeSlashIcon, MagnifyingGlass } from '@phosphor-icons/react';
import {
  CopyButton,
  Field,
  FieldGroup,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
  Kbd,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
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

function LinkAndPassword() {
  const [visible, setVisible] = useState(false);
  const action = visible ? 'Ocultar la contraseña' : 'Ver la contraseña';
  return (
    <TooltipProvider>
      <FieldGroup className="w-80">
        <Field>
          <FieldLabel htmlFor="enlace">Enlace para reservar</FieldLabel>
          <InputGroup>
            <InputGroupInput id="enlace" readOnly value="https://reservas.ejemplo.com" />
            <InputGroupAddon align="inline-end">
              <CopyButton size="icon-xs" value="https://reservas.ejemplo.com" label="Copiar el enlace" />
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Field>
          <FieldLabel htmlFor="clave">Contraseña nueva</FieldLabel>
          <InputGroup>
            <InputGroupInput id="clave" type={visible ? 'text' : 'password'} autoComplete="new-password" defaultValue="una de ejemplo" />
            <InputGroupAddon align="inline-end">
              <Tooltip>
                <TooltipTrigger asChild>
                  <InputGroupButton size="icon-xs" aria-label={action} onClick={() => setVisible(!visible)}>
                    {visible ? <EyeSlashIcon /> : <EyeIcon />}
                  </InputGroupButton>
                </TooltipTrigger>
                <TooltipContent>{action}</TooltipContent>
              </Tooltip>
            </InputGroupAddon>
          </InputGroup>
        </Field>
      </FieldGroup>
    </TooltipProvider>
  );
}

/** Lo que se lleva a otro sitio se lee, no se escribe, y el botón lo copia. En una contraseña, el ojo la enseña. */
export const InputGroupConBoton: Story = { name: 'InputGroup: con un botón', render: () => <LinkAndPassword /> };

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
