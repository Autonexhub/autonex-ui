import type { Meta, StoryObj } from '@storybook/react';
import { Fragment, useState } from 'react';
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
  ComboboxTrigger,
  ComboboxValue,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldLabel,
  useComboboxAnchor,
} from '@autonexhub/react';

const meta: Meta = {
  title: '2-Molecules/Combobox',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Elegir de una lista larga escribiendo. Busca sin distinguir acentos ni mayúsculas. Es la base de todos los selectores con búsqueda: TimeSelect, PropSelect, PrioritySelect, FamilySelect, LocationMultiSelect y WorkspaceSwitcher. Con pocas opciones fijas se usa Select.\n\n' +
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

function Lista() {
  return (
    <ComboboxContent>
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

export const Default: Story = {
  name: 'Por defecto',
  render: () => (
    <div className="w-64">
      <Combobox items={TECNICOS}>
        <ComboboxInput placeholder="Elige un técnico" />
        <Lista />
      </Combobox>
    </div>
  ),
};

export const ConBorrar: Story = {
  name: 'Con botón de borrar',
  render: () => (
    <div className="w-64">
      <Combobox items={TECNICOS} defaultValue={TECNICOS[2]}>
        <ComboboxInput placeholder="Elige un técnico" showClear />
        <Lista />
      </Combobox>
    </div>
  ),
};

export const DesdeBoton: Story = {
  name: 'Desde un botón',
  render: () => (
    <Combobox items={TECNICOS} defaultValue={TECNICOS[0]}>
      <ComboboxTrigger render={<Button variant="outline" className="w-56 justify-between font-normal" />}>
        <ComboboxValue />
      </ComboboxTrigger>
      <ComboboxContent>
        <ComboboxInput showTrigger={false} placeholder="Buscar técnico" />
        <ComboboxEmpty>Nadie con ese nombre</ComboboxEmpty>
        <ComboboxList>
          {(t: Tecnico) => (
            <ComboboxItem key={t.value} value={t}>
              {t.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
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
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>Nadie con ese nombre</ComboboxEmpty>
        <ComboboxList>
          {(t: Tecnico) => (
            <ComboboxItem key={t.value} value={t}>
              {t.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export const Multiple: Story = { name: 'Varios a la vez', render: () => <Varios /> };

const GRUPOS = [
  { value: 'Recepción', items: TECNICOS.slice(0, 4) },
  { value: 'Dirección', items: TECNICOS.slice(4, 7) },
];

export const Grupos: Story = {
  render: () => (
    <div className="w-64">
      <Combobox items={GRUPOS}>
        <ComboboxInput placeholder="Elige una persona" />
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
    </div>
  ),
};

function DentroDeDialogo() {
  const [tecnico, setTecnico] = useState<Tecnico | null>(null);
  return (
    <Dialog>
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
            <Lista />
          </Combobox>
        </Field>
      </DialogContent>
    </Dialog>
  );
}

export const EnDialogo: Story = { name: 'Dentro de un diálogo', render: () => <DentroDeDialogo /> };

export const Desactivado: Story = {
  render: () => (
    <div className="w-64">
      <Combobox items={TECNICOS} defaultValue={TECNICOS[0]} disabled>
        <ComboboxInput disabled />
        <Lista />
      </Combobox>
    </div>
  ),
};
