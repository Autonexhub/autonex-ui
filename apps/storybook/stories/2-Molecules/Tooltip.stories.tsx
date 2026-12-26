import type { Meta, StoryObj } from '@storybook/react';
import { Button, Kbd, Tooltip, TooltipContent, TooltipTrigger } from '@autonexhub/react';
import { FloppyDisk } from '@phosphor-icons/react';

const meta: Meta<typeof Tooltip> = {
  title: '2-Molecules/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '340px' },
      description: {
        component:
          'El nombre de un botón que solo tiene icono, al pasar el ratón o al llegar con el teclado. No lleva nada imprescindible: en el móvil no se ve. `TooltipProvider` va una vez en la raíz de la aplicación.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Tooltip>;

export const Lados: Story = {
  render: () => (
    <div className="flex flex-col items-center gap-14 pt-10">
      <Tooltip open>
        <TooltipTrigger asChild>
          <Button variant="outline">Arriba</Button>
        </TooltipTrigger>
        <TooltipContent>Arriba, si no se dice nada</TooltipContent>
      </Tooltip>
      <div className="flex gap-10">
        <Tooltip open>
          <TooltipTrigger asChild>
            <Button variant="outline">Izquierda</Button>
          </TooltipTrigger>
          <TooltipContent side="left">A la izquierda</TooltipContent>
        </Tooltip>
        <Tooltip open>
          <TooltipTrigger asChild>
            <Button variant="outline">Derecha</Button>
          </TooltipTrigger>
          <TooltipContent side="right">A la derecha</TooltipContent>
        </Tooltip>
      </div>
      <Tooltip open>
        <TooltipTrigger asChild>
          <Button variant="outline">Abajo</Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Abajo</TooltipContent>
      </Tooltip>
    </div>
  ),
};

export const ConAtajo: Story = {
  name: 'Con atajo de teclado',
  parameters: { docs: { story: { height: '160px' } } },
  render: () => (
    <div className="flex justify-center pt-10">
      <Tooltip open>
        <TooltipTrigger asChild>
          <Button variant="outline" size="icon" aria-label="Guardar">
            <FloppyDisk />
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          Guardar <Kbd>⌘S</Kbd>
        </TooltipContent>
      </Tooltip>
    </div>
  ),
};
