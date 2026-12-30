import type { Meta, StoryObj } from '@storybook/react-vite';
import { Separator } from '@autonexhub/react';

/** Una línea entre dos cosas. Muchas veces basta con dejar más espacio. */
const meta: Meta<typeof Separator> = {
  title: 'Estructura/Separator',
  component: Separator,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Separator>;

export const HorizontalYVertical: Story = {
  name: 'Horizontal y vertical',
  render: () => (
    <div className="flex w-80 flex-col gap-4 text-sm">
      <div className="flex flex-col gap-1">
        <p className="font-medium">Gimnasio Norte</p>
        <p className="text-muted-foreground">Tres centros y dos agentes.</p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-4">
        <span>Conversaciones</span>
        <Separator orientation="vertical" />
        <span>Contactos</span>
        <Separator orientation="vertical" />
        <span>Reservas</span>
      </div>
    </div>
  ),
};
