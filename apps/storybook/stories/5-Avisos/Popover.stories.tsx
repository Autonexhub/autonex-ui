import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from '@autonexhub/react';

const meta: Meta<typeof Popover> = {
  title: 'Avisos y ventanas/Popover',
  component: Popover,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '340px' },
      description: {
        component:
          'Un recuadro junto al botón que lo abre, para ajustar algo sin salir de la página. Con `PopoverAnchor` sale de otro elemento. Para una lista de acciones está `DropdownMenu`; para un texto de ayuda, `Tooltip`. Cuándo toca cada uno está en [Ventanas y menús](?path=/docs/normas-ventanas-y-menús--docs).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Popover>;

export const Formulario: Story = {
  render: () => (
    <Popover defaultOpen>
      <PopoverTrigger asChild>
        <Button variant="outline">Horario</Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <PopoverHeader>
          <PopoverTitle>Horario de atención</PopoverTitle>
          <PopoverDescription>Fuera de estas horas responde el agente.</PopoverDescription>
        </PopoverHeader>
        <FieldGroup className="gap-4">
          <Field orientation="horizontal">
            <FieldLabel htmlFor="popover-abre">Abre</FieldLabel>
            <Input id="popover-abre" defaultValue="9:00" />
          </Field>
          <Field orientation="horizontal">
            <FieldLabel htmlFor="popover-cierra">Cierra</FieldLabel>
            <Input id="popover-cierra" defaultValue="20:00" />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  ),
};
