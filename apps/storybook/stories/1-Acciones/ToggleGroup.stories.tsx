import type { Meta, StoryObj } from '@storybook/react-vite';
import { ToggleGroup, ToggleGroupItem } from '@autonexhub/react';
import { TextB, TextItalic, TextUnderline } from '@phosphor-icons/react';

/** De dos a siete opciones a la vista: una sola (`single`) o varias (`multiple`). Si cambian lo que se ve debajo, `Tabs`. */
const meta: Meta<typeof ToggleGroup> = {
  title: 'Acciones/ToggleGroup',
  component: ToggleGroup,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ToggleGroup>;

export const UnaSola: Story = {
  name: 'Una sola',
  render: () => (
    <ToggleGroup type="single" variant="outline" defaultValue="week" aria-label="Periodo">
      <ToggleGroupItem value="day">Día</ToggleGroupItem>
      <ToggleGroupItem value="week">Semana</ToggleGroupItem>
      <ToggleGroupItem value="month">Mes</ToggleGroupItem>
      <ToggleGroupItem value="year" disabled>
        Año
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Varias: Story = {
  render: () => (
    <ToggleGroup type="multiple" defaultValue={['bold']} aria-label="Formato del texto">
      <ToggleGroupItem value="bold" aria-label="Negrita">
        <TextB />
      </ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Cursiva">
        <TextItalic />
      </ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Subrayado">
        <TextUnderline />
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};
