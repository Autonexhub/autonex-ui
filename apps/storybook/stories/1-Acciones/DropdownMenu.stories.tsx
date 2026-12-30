import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@autonexhub/react';
import { Archive, DotsThree, Envelope, Link, PencilSimple, ShareNetwork, Trash } from '@phosphor-icons/react';

const meta: Meta<typeof DropdownMenu> = {
  title: 'Acciones/DropdownMenu',
  component: DropdownMenu,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '360px' },
      description: {
        component:
          'El menú que abre un botón. Los grupos se separan con `DropdownMenuSeparator` y lo que elimina va el último, con `variant="destructive"`. Para elegir un valor de un formulario está `Select`. Cuándo toca cada uno está en [Ventanas y menús](?path=/docs/normas-ventanas-y-menús--docs).',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof DropdownMenu>;

export const Acciones: Story = {
  render: () => (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" aria-label="Acciones de Lucía Martín">
          <DotsThree weight="bold" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <PencilSimple />
            Editar
            <DropdownMenuShortcut>⌘E</DropdownMenuShortcut>
          </DropdownMenuItem>
          <DropdownMenuSub defaultOpen>
            <DropdownMenuSubTrigger className="gap-2.5">
              <ShareNetwork />
              Compartir
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent>
              <DropdownMenuGroup>
                <DropdownMenuItem>
                  <Envelope />
                  Por correo
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link />
                  Copiar enlace
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuSubContent>
          </DropdownMenuSub>
          <DropdownMenuItem disabled>
            <Archive />
            Archivar
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem variant="destructive">
            <Trash />
            Eliminar
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};

/** Casillas para lo que se enciende por separado y una lista de opciones para lo que solo admite una. */
export const Opciones: Story = {
  render: function Render() {
    const [columns, setColumns] = useState({ canal: true, centro: false });
    const [sort, setSort] = useState('recientes');
    return (
      <DropdownMenu defaultOpen>
        <DropdownMenuTrigger asChild>
          <Button variant="outline">Vista</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Columnas</DropdownMenuLabel>
            <DropdownMenuCheckboxItem checked={columns.canal} onCheckedChange={(canal) => setColumns({ ...columns, canal })}>
              Canal
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem checked={columns.centro} onCheckedChange={(centro) => setColumns({ ...columns, centro })}>
              Centro
            </DropdownMenuCheckboxItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuLabel>Orden</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              <DropdownMenuRadioItem value="recientes">Más recientes</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="antiguas">Más antiguas</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  },
};
