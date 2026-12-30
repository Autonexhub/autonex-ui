import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Toggle } from '@autonexhub/react';
import { BookmarkSimple } from '@phosphor-icons/react';

/** Un botón que se queda pulsado. Varios juntos, `ToggleGroup`; un ajuste con nombre, `Switch`. */
const meta: Meta<typeof Toggle> = {
  title: 'Acciones/ToggleGroup',
  component: Toggle,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Toggle>;

function Marcador({ defaultPressed = false, children, ...props }: ComponentProps<typeof Toggle>) {
  const [pressed, setPressed] = useState(defaultPressed);
  return (
    <Toggle pressed={pressed} onPressedChange={setPressed} {...props}>
      <BookmarkSimple weight={pressed ? 'fill' : 'regular'} />
      {children}
    </Toggle>
  );
}

/** Al pulsarlo se rellena el icono (`weight="fill"`), no solo el fondo. */
export const ToggleEstados: Story = {
  name: 'Toggle: estados',
  render: () => (
    <div className="flex items-center gap-4">
      <Marcador aria-label="Guardar en marcadores" />
      <Marcador variant="outline" defaultPressed>
        Marcador
      </Marcador>
      <Marcador variant="outline" disabled>
        Marcador
      </Marcador>
    </div>
  ),
};

export const ToggleTamanos: Story = {
  name: 'Toggle: tamaños',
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
