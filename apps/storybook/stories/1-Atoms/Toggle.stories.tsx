import type { Meta, StoryObj } from '@storybook/react';
import { Toggle } from '@autonexhub/react';
import { BookmarkSimple } from '@phosphor-icons/react';

/** Un botón que se queda pulsado. Varios juntos, `ToggleGroup`; un ajuste con nombre, `Switch`. */
const meta: Meta<typeof Toggle> = {
  title: '1-Atoms/Toggle',
  component: Toggle,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Toggle>;

/** Al pulsarlo se rellena el icono, no solo el fondo. */
export const Estados: Story = {
  render: () => (
    <div className="flex items-center gap-4">
      <Toggle aria-label="Guardar en marcadores">
        <BookmarkSimple />
      </Toggle>
      <Toggle variant="outline" className="group/marcador" defaultPressed>
        <BookmarkSimple className="group-data-[state=on]/marcador:fill-foreground" />
        Marcador
      </Toggle>
      <Toggle variant="outline" disabled>
        <BookmarkSimple />
        Marcador
      </Toggle>
    </div>
  ),
};

export const Tamanos: Story = {
  name: 'Tamaños',
  render: () => (
    <div className="flex items-center gap-4">
      {(['sm', 'default', 'lg'] as const).map((size) => (
        <Toggle key={size} variant="outline" size={size}>
          Marcador
        </Toggle>
      ))}
    </div>
  ),
};
