import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { TagIcon } from '@phosphor-icons/react';
import { Badge, Button, EditableNameTable } from '@autonexhub/react';

const meta: Meta = {
  title: 'Pantallas de Marta/ServicePriceEditor',
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'Cosas que solo tienen nombre: tarifas, familias… Al pulsar una fila se edita en una ventana, el botón «Nueva…» de la página abre la misma ventana vacía (`createOpen`) y la papelera pide confirmación. ' +
          'Por dentro es un `ResponsiveList`, así que en el móvil sale como lista y cargando enseña sus filas en gris.',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

interface Tarifa { id: number; name: string; is_default: boolean }

function Tarifas({ inicial }: { inicial: Tarifa[] }) {
  const [items, setItems] = useState(inicial);
  const [creando, setCreando] = useState(false);
  return (
    <div className="flex flex-col gap-4">
    <Button className="self-end" onClick={() => setCreando(true)}>Nueva tarifa</Button>
    <EditableNameTable
      noun="tarifa"
      createOpen={creando}
      onCreateOpenChange={setCreando}
      items={items}
      extraHeader="Uso"
      renderExtra={(x) =>
        x.is_default ? (
          <Badge variant="secondary">Por defecto</Badge>
        ) : (
          <Button variant="outline" size="sm" onClick={() => setItems((p) => p.map((i) => ({ ...i, is_default: i.id === x.id })))}>
            Hacer por defecto
          </Button>
        )
      }
      canDelete={(x) => !x.is_default}
      deleteDisabledReason="La tarifa por defecto no se puede eliminar"
      deleteDescription={(x) => `Se eliminará «${x.name}».`}
      emptyIcon={<TagIcon />}
      emptyTitle="Todavía no hay tarifas"
      emptyDescription="Crea una para cobrar distinto según el tipo de cliente (ej.: Abonado)."
      namePlaceholder="Ej.: Abonado"
      onCreate={async (name) => setItems((p) => [...p, { id: Date.now(), name, is_default: p.length === 0 }])}
      onRename={async (x, name) => setItems((p) => p.map((i) => (i.id === x.id ? { ...i, name } : i)))}
      onDelete={async (x) => setItems((p) => p.filter((i) => i.id !== x.id))}
    />
    </div>
  );
}

const tarifas: Tarifa[] = [
  { id: 1, name: 'Abonado', is_default: false },
  { id: 2, name: 'No abonado', is_default: false },
  { id: 3, name: 'General', is_default: true },
];

export const EditableNameTableLista: Story = { name: 'EditableNameTable: con tarifas', render: () => <Tarifas inicial={tarifas} /> };

export const EditableNameTableVacia: Story = { name: 'EditableNameTable: vacía', render: () => <Tarifas inicial={[]} /> };
