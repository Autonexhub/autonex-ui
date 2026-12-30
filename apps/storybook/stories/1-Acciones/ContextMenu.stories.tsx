import { useEffect, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
  Item,
  ItemContent,
  ItemDescription,
  ItemTitle,
} from '@autonexhub/react';
import { Copy, PencilSimple, ShareNetwork, Trash } from '@phosphor-icons/react';

const meta: Meta<typeof ContextMenu> = {
  title: 'Acciones/DropdownMenu',
  component: ContextMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '420px' },
      description: {
        component:
          'El menú del clic derecho, con las mismas piezas que `DropdownMenu`. Nunca es la única forma de llegar a una acción: en el móvil no hay clic derecho.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof ContextMenu>;

function MenuDeFila() {
  const row = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);
  const [priority, setPriority] = useState('media');
  // El menú contextual no se puede abrir por código: se simula el clic derecho para verlo ya abierto.
  useEffect(() => {
    row.current?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 180, clientY: 60 }));
  }, []);
  return (
    <ContextMenu modal={false}>
      <ContextMenuTrigger asChild>
        <Item ref={row} variant="outline" className="max-w-md">
          <ItemContent>
            <ItemTitle>Lucía Martín</ItemTitle>
            <ItemDescription>Pulsa con el botón derecho</ItemDescription>
          </ItemContent>
        </Item>
      </ContextMenuTrigger>
      <ContextMenuContent aria-label="Acciones" className="w-56">
        <ContextMenuGroup>
          <ContextMenuItem>
            <PencilSimple />
            Editar
            <ContextMenuShortcut>⌘E</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuItem>
            <Copy />
            Copiar teléfono
          </ContextMenuItem>
          <ContextMenuSub>
            <ContextMenuSubTrigger className="gap-2.5">
              <ShareNetwork />
              Compartir
            </ContextMenuSubTrigger>
            <ContextMenuSubContent>
              <ContextMenuGroup>
                <ContextMenuItem>Por correo</ContextMenuItem>
                <ContextMenuItem>Por WhatsApp</ContextMenuItem>
              </ContextMenuGroup>
            </ContextMenuSubContent>
          </ContextMenuSub>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuCheckboxItem checked={pinned} onCheckedChange={setPinned}>
            Fijar arriba
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>Prioridad</ContextMenuLabel>
          <ContextMenuRadioGroup value={priority} onValueChange={setPriority}>
            <ContextMenuRadioItem value="alta">Alta</ContextMenuRadioItem>
            <ContextMenuRadioItem value="media">Media</ContextMenuRadioItem>
          </ContextMenuRadioGroup>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuItem variant="destructive">
            <Trash />
            Eliminar
          </ContextMenuItem>
        </ContextMenuGroup>
      </ContextMenuContent>
    </ContextMenu>
  );
}

export const ContextMenuEnUnaFila: Story = { name: 'ContextMenu', render: () => <MenuDeFila /> };
