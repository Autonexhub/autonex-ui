import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import {
  Badge,
  Button,
  ChannelBadge,
  Field,
  FieldGroup,
  FieldLabel,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@autonexhub/react';

const meta: Meta<typeof Sheet> = {
  title: 'Avisos y ventanas/Sheet',
  component: Sheet,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      story: { inline: false, height: '520px' },
      description: {
        component:
          'El panel que sale por un lado. Con velo, para algo largo que pide toda la atención; sin velo (`<Sheet modal={false}>` y `<SheetContent inline>`), para ver el detalle de una fila con la lista viva detrás. `side` cambia el lado.',
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Sheet>;

export const ConVelo: Story = {
  name: 'Con velo',
  render: () => (
    <Sheet defaultOpen>
      <SheetTrigger asChild>
        <Button variant="outline">Editar contacto</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Editar contacto</SheetTitle>
          <SheetDescription>El cambio se ve en todas sus conversaciones.</SheetDescription>
        </SheetHeader>
        <FieldGroup className="px-6">
          <Field>
            <FieldLabel htmlFor="sheet-nombre">Nombre</FieldLabel>
            <Input id="sheet-nombre" defaultValue="Anna Puig" />
          </Field>
          <Field>
            <FieldLabel htmlFor="sheet-telefono">Teléfono</FieldLabel>
            <Input id="sheet-telefono" type="tel" defaultValue="+34 612 345 678" />
          </Field>
        </FieldGroup>
        <SheetFooter>
          <SheetClose asChild>
            <Button>Guardar</Button>
          </SheetClose>
          <SheetClose asChild>
            <Button variant="outline">Cancelar</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  ),
};

const ROWS = [
  { id: 1, name: 'Anna Puig', phone: '+34 612 345 678', channel: 'whatsapp' as const, status: 'Esperando agente' },
  { id: 2, name: 'Marc Vidal', phone: '+34 655 000 111', channel: 'voice' as const, status: 'Resuelta' },
  { id: 3, name: 'Laia Serra', phone: '+34 699 222 333', channel: 'instagram' as const, status: 'Resuelta' },
];

function PanelDeLista() {
  const [selected, setSelected] = useState<number | null>(1);
  const row = ROWS.find((r) => r.id === selected);
  return (
    // `AppShell` ya marca su tarjeta con `data-shell-panel-host`: aquí se hace a mano para verlo suelto.
    <div data-shell-panel-host className="relative h-[460px] overflow-hidden rounded-2xl border p-6">
      <ItemGroup>
        {ROWS.map((r) => (
          <Item key={r.id} asChild variant={selected === r.id ? 'muted' : 'default'} size="sm">
            <button type="button" data-list-row onClick={() => setSelected(r.id)}>
              <ItemContent className="text-left">
                <ItemTitle>{r.name}</ItemTitle>
                <ItemDescription>{r.phone}</ItemDescription>
              </ItemContent>
            </button>
          </Item>
        ))}
      </ItemGroup>
      <Sheet open={row !== undefined} onOpenChange={(open) => !open && setSelected(null)} modal={false}>
        <SheetContent
          inline
          className="data-[side=right]:w-80 data-[side=right]:min-w-0"
          onPointerDownOutside={(e) => {
            if ((e.target as HTMLElement).closest('[data-list-row]')) e.preventDefault();
          }}
        >
          <SheetHeader>
            <SheetTitle>{row?.name}</SheetTitle>
            <SheetDescription>{row?.phone}</SheetDescription>
          </SheetHeader>
          <ItemGroup className="px-3">
            <Item size="xs">
              <ItemContent>Canal</ItemContent>
              <ItemActions>{row && <ChannelBadge channel={row.channel} />}</ItemActions>
            </Item>
            <Item size="xs">
              <ItemContent>Estado</ItemContent>
              <ItemActions>
                <Badge variant={row?.status === 'Resuelta' ? 'success' : 'warning'}>{row?.status}</Badge>
              </ItemActions>
            </Item>
          </ItemGroup>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/** Pulsar otra fila cambia el panel sin cerrarlo; se cierra con la equis, Esc o un clic fuera de la lista. */
export const SinVelo: Story = {
  name: 'Sin velo, junto a una lista',
  render: () => <PanelDeLista />,
};
