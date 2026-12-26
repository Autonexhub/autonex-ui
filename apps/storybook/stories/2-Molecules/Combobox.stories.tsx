import type { Meta, StoryObj } from '@storybook/react';
import { Fragment, useState, type ComponentProps } from 'react';
import {
  Button,
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxSeparator,
  ComboboxValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldGroup,
  FieldLabel,
  useComboboxAnchor,
} from '@autonexhub/react';
import { opened } from '../open-story';

const meta: Meta = {
  title: '2-Molecules/Combobox',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Elegir de una lista larga escribiendo. Busca sin distinguir acentos ni mayúsculas. Es la base de todos los selectores con búsqueda: TimeSelect, PropSelect, PrioritySelect, FamilySelect, LocationMultiSelect y WorkspaceSwitcher. Con pocas opciones fijas se usa Select; para abrir la lista desde un botón, `PropSelect`.\n\n' +
          '```\nCombobox\n├── ComboboxInput\n└── ComboboxContent\n    ├── ComboboxEmpty\n    └── ComboboxList\n        └── ComboboxItem\n```',
      },
    },
  },
};
export default meta;
type Story = StoryObj;

type Tecnico = { value: string; label: string };
const TECNICOS: Tecnico[] = [
  'Ana López', 'Bruno Sáez', 'Carla Núñez', 'Diego Martín', 'Elena Ríos', 'Félix Ortega', 'Gema Peña', 'Héctor Vidal', 'Inés Muñoz', 'Jaime Gil',
].map((label, i) => ({ value: String(i + 1), label }));

function Opciones(props: ComponentProps<typeof ComboboxContent>) {
  return (
    <ComboboxContent {...props}>
      <ComboboxEmpty>Nadie con ese nombre</ComboboxEmpty>
      <ComboboxList>
        {(t: Tecnico) => (
          <ComboboxItem key={t.value} value={t}>
            {t.label}
          </ComboboxItem>
        )}
      </ComboboxList>
    </ComboboxContent>
  );
}

export const Lista: Story = {
  ...opened('360px'),
  render: () => (
    <Combobox items={TECNICOS}>
      <ComboboxInput className="w-64" placeholder="Elige un técnico" aria-label="Técnico" />
      <Opciones />
    </Combobox>
  ),
};

function Varios() {
  const anchor = useComboboxAnchor();
  return (
    <Combobox multiple autoHighlight items={TECNICOS} defaultValue={TECNICOS.slice(0, 2)}>
      <ComboboxChips ref={anchor} className="w-80">
        <ComboboxValue>
          {(elegidos: Tecnico[]) => (
            <Fragment>
              {elegidos.map((t) => (
                <ComboboxChip key={t.value}>{t.label}</ComboboxChip>
              ))}
              <ComboboxChipsInput aria-label="Añadir técnico" />
            </Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <Opciones anchor={anchor} />
    </Combobox>
  );
}

export const Multiple: Story = { ...opened('360px'), name: 'Varios a la vez', render: () => <Varios /> };

const GRUPOS = [
  { value: 'Recepción', items: TECNICOS.slice(0, 4) },
  { value: 'Dirección', items: TECNICOS.slice(4, 7) },
];

export const Grupos: Story = {
  ...opened('360px'),
  render: () => (
    <Combobox items={GRUPOS}>
      <ComboboxInput className="w-64" placeholder="Elige una persona" aria-label="Persona" />
      <ComboboxContent>
        <ComboboxEmpty>Nadie con ese nombre</ComboboxEmpty>
        <ComboboxList>
          {(g: (typeof GRUPOS)[number], i: number) => (
            <ComboboxGroup key={g.value} items={g.items}>
              <ComboboxLabel>{g.value}</ComboboxLabel>
              <ComboboxCollection>
                {(t: Tecnico) => (
                  <ComboboxItem key={t.value} value={t}>
                    {t.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
              {i < GRUPOS.length - 1 && <ComboboxSeparator />}
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  ),
};

function DentroDeDialogo() {
  const [tecnico, setTecnico] = useState<Tecnico | null>(null);
  return (
    <Dialog defaultOpen>
      <DialogTrigger asChild>
        <Button variant="outline">Asignar técnico</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Asignar técnico</DialogTitle>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor="tecnico">Técnico</FieldLabel>
          <Combobox items={TECNICOS} value={tecnico} onValueChange={setTecnico}>
            <ComboboxInput id="tecnico" placeholder="Elige un técnico" />
            <Opciones />
          </Combobox>
        </Field>
      </DialogContent>
    </Dialog>
  );
}

export const EnDialogo: Story = {
  name: 'Dentro de una ventana',
  parameters: { layout: 'padded', docs: { story: { inline: false, height: '320px' } } },
  render: () => <DentroDeDialogo />,
};

/** Con `showClear` se puede quitar lo elegido. */
export const ConValor: Story = {
  name: 'Con valor',
  render: () => (
    <FieldGroup className="w-64">
      <Field>
        <FieldLabel htmlFor="quien">Quién lo lleva</FieldLabel>
        <Combobox items={TECNICOS} defaultValue={TECNICOS[2]}>
          <ComboboxInput id="quien" showClear />
          <Opciones />
        </Combobox>
      </Field>
      <Field data-disabled>
        <FieldLabel htmlFor="abrio">Quién lo abrió</FieldLabel>
        <Combobox items={TECNICOS} defaultValue={TECNICOS[0]} disabled>
          <ComboboxInput id="abrio" disabled />
          <Opciones />
        </Combobox>
      </Field>
    </FieldGroup>
  ),
};
