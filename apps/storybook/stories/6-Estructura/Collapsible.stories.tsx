import type { Meta, StoryObj } from '@storybook/react-vite';
import { CaretDown } from '@phosphor-icons/react';
import { Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@autonexhub/react';

/** Un solo bloque que se abre y se cierra. Para varios seguidos, `Accordion`. */
const meta: Meta<typeof Collapsible> = {
  title: 'Estructura/Accordion',
  component: Collapsible,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Collapsible>;

export const CollapsibleAbierto: Story = {
  name: 'Collapsible',
  render: () => (
    <Collapsible defaultOpen className="w-96 rounded-4xl data-[state=open]:bg-muted">
      <CollapsibleTrigger asChild>
        <Button variant="ghost" className="group w-full">
          Detalles de la llamada
          <CaretDown data-icon="inline-end" className="ml-auto transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="flex flex-col items-start gap-2 p-2.5 pt-0 text-sm">
        <p>Duró 3 minutos y 24 segundos. La atendió el agente y terminó con una reserva.</p>
        <Button size="xs">Escuchar</Button>
      </CollapsibleContent>
    </Collapsible>
  ),
};
