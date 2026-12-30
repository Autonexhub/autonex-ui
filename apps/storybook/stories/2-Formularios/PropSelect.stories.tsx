import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Gear, MagicWand } from '@phosphor-icons/react';
import { DataList, DataRow, Field, FieldLabel, PersonAvatar, PropSelect, TagChip, type PropOption } from '@autonexhub/react';
import { opened } from '../open-story';

/**
 * Elegir un valor de una lista desde un botón: el `Combobox` original con el buscador dentro del menú, más grupos,
 * "Sin …" y acciones al pie. El buscador se ve solo con más de 7 opciones. Sin `onChange` (o con `disabled`) es solo
 * lectura. `PrioritySelect` y `WorkspaceSwitcher` son esta pieza con sus opciones.
 */
const meta: Meta<typeof PropSelect> = { title: 'Formularios/PropSelect', component: PropSelect, tags: ['autodocs'] };
export default meta;
type Story = StoryObj<typeof PropSelect>;

const people: PropOption<number>[] = [
  { id: 1, label: 'Ana López', group: 'Recepción', hint: 'Recepcionista', person: { name: 'Ana López' } },
  { id: 2, label: 'Luis Gil', group: 'Recepción', person: { name: 'Luis Gil' } },
  { id: 3, label: 'Marta Ruiz', group: 'Dirección', hint: 'Gerente', person: { name: 'Marta Ruiz' } },
];

function Owner({ initial = null, options = people, disabled, readOnly }: {
  initial?: number | null; options?: PropOption<number>[]; disabled?: boolean; readOnly?: boolean;
}) {
  const [id, setId] = useState<number | null>(initial);
  const current = options.find((o) => o.id === id) ?? null;
  return (
    <DataList className="w-72">
      <DataRow label="Responsable">
        <PropSelect
          value={current}
          options={options}
          onChange={readOnly ? undefined : setId}
          disabled={disabled}
          emptyLabel="Sin responsable"
          ariaLabel="Cambiar responsable"
          renderValue={
            <span className="inline-flex min-w-0 items-center gap-2">
              <PersonAvatar person={current?.person ?? null} />
              <span className={current ? 'truncate' : 'text-muted-foreground'}>{current?.label ?? 'Sin responsable'}</span>
            </span>
          }
        />
      </DataRow>
    </DataList>
  );
}

export const Default: Story = { ...opened('340px'), name: 'En una ficha', render: () => <Owner initial={3} /> };

export const EnFormulario: Story = {
  name: 'En un formulario',
  parameters: { docs: { description: { story: '`size="field"`: un campo igual que un `Select`, con grupos y personas.' } } },
  render: function Render() {
    const [id, setId] = useState<number | null>(null);
    return (
      <Field className="w-64">
        <FieldLabel>Responsable</FieldLabel>
        <PropSelect size="field" value={people.find((p) => p.id === id) ?? null} options={people} onChange={setId} emptyLabel="Sin responsable" ariaLabel="Responsable" />
      </Field>
    );
  },
};

const clients: PropOption<number>[] = [
  { id: 1, label: 'Clínica Azul', hint: 'Domiciliado, 4821' },
  { id: 2, label: 'Centro deportivo Norte, piscina y sala', hint: 'Por transferencia' },
  { id: 3, label: 'Box Sur', hint: 'Sin NIF', disabled: true },
  { id: 4, label: 'Residencia Los Olivos', hint: 'Falta su contacto en Holded', disabled: true },
];

/** La que no se puede elegir se apaga y dice por qué en `hint`. Van al final de la lista. Un nombre largo se lee en dos líneas. */
export const ConOpcionesApagadas: Story = {
  ...opened('300px'),
  name: 'Con opciones que no se pueden elegir',
  render: function Render() {
    const [id, setId] = useState<number | null>(1);
    return (
      <Field className="w-64">
        <FieldLabel>Cliente</FieldLabel>
        <PropSelect size="field" value={clients.find((c) => c.id === id) ?? null} options={clients} onChange={setId} allowEmpty={false} emptyLabel="Elige un cliente" ariaLabel="Cliente" />
      </Field>
    );
  },
};

const many: PropOption<number>[] = ['Serrano', 'Retiro', 'Chamberí', 'Salamanca', 'Tetuán', 'Arganzuela', 'Moncloa', 'Usera', 'Vallecas'].map(
  (name, i) => ({ id: i + 1, label: name, person: { name } }),
);
/** Más de 7 opciones: sale el buscador. */
export const ManyOptions: Story = { name: 'Muchas opciones', render: () => <Owner options={many} initial={2} /> };
export const ReadOnly: Story = { name: 'Solo lectura', render: () => <Owner initial={1} readOnly /> };

const categories: PropOption<string>[] = [
  { id: 'billing', label: 'Facturación', color: 'var(--chart-1)' },
  { id: 'appointments', label: 'Citas', color: 'var(--chart-2)' },
  { id: 'results', label: 'Resultados', color: 'var(--chart-3)' },
];

/** Con un `TagChip` como disparador y acciones al pie: la base de un selector de categoría. */
export const TagTriggerWithActions: Story = {
  name: 'Con su propio botón y acciones',
  render: function Render() {
    const [id, setId] = useState<string | null>('billing');
    const current = categories.find((c) => c.id === id) ?? null;
    return (
      <PropSelect
        value={current}
        options={categories}
        onChange={setId}
        emptyLabel="Sin categoría"
        ariaLabel="Cambiar categoría"
        trigger={<TagChip label={current?.label} color={current?.color} emptyLabel="Sin categoría" suffix={<MagicWand className="size-3 shrink-0 text-ai" />} aria-label="Cambiar categoría" />}
        actions={[
          { label: 'Clasificar con IA', icon: <MagicWand className="text-ai" />, onSelect: () => {} },
          { label: 'Gestionar categorías', icon: <Gear />, onSelect: () => {} },
        ]}
      />
    );
  },
};

/**
 * Con `create`, «Crear familia…» sale al pie del menú y pide el nombre ahí mismo, sin otra ventana. Empieza con lo que se
 * buscaba, y lo creado queda elegido. Escape y «Cancelar» vuelven a la lista.
 */
export const QueDejaCrear: Story = {
  ...opened('300px'),
  name: 'Que deja crear',
  play: async () => {
    const foot = () => [...document.querySelectorAll('button')].find((b) => b.textContent === 'Crear familia…');
    for (let frame = 0; frame < 60 && !foot(); frame++) await new Promise(requestAnimationFrame);
    foot()?.click();
  },
  render: function Render() {
    const [families, setFamilies] = useState<PropOption<number>[]>([
      { id: 1, label: 'Abonos' },
      { id: 2, label: 'Clases' },
      { id: 3, label: 'Piscina' },
    ]);
    const [id, setId] = useState<number | null>(null);
    return (
      <Field className="w-64">
        <FieldLabel>Familia</FieldLabel>
        <PropSelect
          size="field"
          value={families.find((f) => f.id === id) ?? null}
          options={families}
          onChange={setId}
          emptyLabel="Sin familia"
          ariaLabel="Familia"
          create={{
            label: 'Crear familia…',
            title: 'Nueva familia',
            submitLabel: 'Crear familia',
            placeholder: 'Ej.: Cursos de piscina',
            onCreate: async (label) => {
              const next = families.length + 1;
              setFamilies((all) => [...all, { id: next, label }]);
              return next;
            },
          }}
        />
      </Field>
    );
  },
};
