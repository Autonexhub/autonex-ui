import { useEffect, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Button,
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
  Kbd,
} from '@autonexhub/react';
import { CalendarBlank, ChatCircle, Gear, House, Users } from '@phosphor-icons/react';

const meta: Meta<typeof Command> = {
  title: '2-Molecules/Command',
  component: Command,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Una lista que se filtra al escribir. Con `CommandDialog` es el buscador de toda la aplicación. Para elegir un valor en un formulario está `Combobox`. Si los resultados los filtra el servidor, `<Command shouldFilter={false}>`.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Command>;

const Lista = () => (
  <>
    <CommandInput placeholder="Busca una página o una acción" />
    <CommandList>
      <CommandEmpty>No hay nada con ese nombre</CommandEmpty>
      <CommandGroup heading="Ir a">
        <CommandItem>
          <House />
          Inicio
        </CommandItem>
        <CommandItem>
          <ChatCircle />
          Conversaciones
        </CommandItem>
        <CommandItem>
          <Users />
          Contactos
        </CommandItem>
      </CommandGroup>
      <CommandSeparator />
      <CommandGroup heading="Acciones">
        <CommandItem>
          <CalendarBlank />
          Nueva cita
          <CommandShortcut>⌘N</CommandShortcut>
        </CommandItem>
        <CommandItem>
          <Gear />
          Ajustes
          <CommandShortcut>⌘,</CommandShortcut>
        </CommandItem>
      </CommandGroup>
    </CommandList>
  </>
);

function Buscador() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Buscar <Kbd>⌘K</Kbd>
      </Button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Buscar" description="Busca una página o una acción">
        <Command>
          <Lista />
        </Command>
      </CommandDialog>
    </>
  );
}

/** Se abre y se cierra con ⌘K. */
export const EnVentana: Story = {
  name: 'En una ventana',
  parameters: { docs: { story: { inline: false, height: '560px' } } },
  render: () => <Buscador />,
};

export const EnLaPagina: Story = {
  name: 'En la página',
  render: () => (
    <Command className="max-w-md border">
      <Lista />
    </Command>
  ),
};

export const SinResultados: Story = {
  name: 'Sin resultados',
  render: () => (
    <Command className="max-w-md border">
      <CommandInput value="xyz" onValueChange={() => {}} />
      <CommandList>
        <CommandEmpty>No hay nada con ese nombre</CommandEmpty>
      </CommandList>
    </Command>
  ),
};
