import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@autonexhub/react';

const meta: Meta<typeof Select> = {
  title: 'Formularios/Select',
  component: Select,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Elegir un valor de una lista corta y fija, en un formulario o en una barra. Si la lista es larga y hay que buscar en ella, `Combobox`; si cambia un dato de una ficha, `PropSelect`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Select>;

export const Lista: Story = {
  parameters: { docs: { story: { inline: false, height: '320px' } } },
  render: () => (
    <Select defaultOpen defaultValue="whatsapp">
      <SelectTrigger className="w-56" aria-label="Canal">
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper">
        <SelectGroup>
          <SelectLabel>Voz</SelectLabel>
          <SelectItem value="phone">Teléfono</SelectItem>
          <SelectItem value="web-call">Llamada web</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Texto</SelectLabel>
          <SelectItem value="whatsapp">WhatsApp</SelectItem>
          <SelectItem value="instagram">Instagram</SelectItem>
          <SelectItem value="telegram" disabled>
            Telegram
          </SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  ),
};

const Opciones = () => (
  <SelectContent>
    <SelectGroup>
      <SelectItem value="serrano">Serrano</SelectItem>
      <SelectItem value="retiro">Retiro</SelectItem>
    </SelectGroup>
  </SelectContent>
);

export const EnFormulario: Story = {
  name: 'En un formulario',
  render: () => (
    <Field className="max-w-xs">
      <FieldLabel htmlFor="select-centro">Centro</FieldLabel>
      <Select>
        <SelectTrigger id="select-centro">
          <SelectValue placeholder="Elige un centro" />
        </SelectTrigger>
        <Opciones />
      </Select>
    </Field>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      <Select defaultValue="serrano">
        <SelectTrigger aria-label="Centro">
          <SelectValue />
        </SelectTrigger>
        <Opciones />
      </Select>
      <Select defaultValue="serrano">
        <SelectTrigger size="sm" aria-label="Centro, pequeño">
          <SelectValue />
        </SelectTrigger>
        <Opciones />
      </Select>
    </div>
  ),
};

export const Desactivado: Story = {
  render: () => (
    <Select defaultValue="serrano" disabled>
      <SelectTrigger aria-label="Centro">
        <SelectValue />
      </SelectTrigger>
      <Opciones />
    </Select>
  ),
};
