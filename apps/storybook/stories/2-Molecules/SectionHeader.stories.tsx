import type { Meta, StoryObj } from '@storybook/react';
import { ArrowLeft } from '@phosphor-icons/react';
import { Button, SectionHeader } from '@autonexhub/react';

const meta: Meta<typeof SectionHeader> = {
  title: '2-Molecules/SectionHeader',
  component: SectionHeader,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
};

export default meta;
type Story = StoryObj<typeof SectionHeader>;

export const ConAcciones: Story = {
  name: 'Con acciones',
  args: { title: 'Contactos', actions: <Button size="sm">Nuevo contacto</Button> },
};

export const ConVolver: Story = {
  name: 'Con botón de volver',
  args: {
    title: 'Lucía Martín',
    prefixAction: (
      <Button variant="ghost" size="icon-sm" aria-label="Volver">
        <ArrowLeft />
      </Button>
    ),
    actions: <Button size="sm">Guardar</Button>,
  },
};
