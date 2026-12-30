import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldDescription, FieldTitle, Progress } from '@autonexhub/react';

/** Cuánto falta de algo que se mide: una subida, un pack de minutos. Si no se sabe, `Spinner`. Las etapas de un proceso van con `StageTrack`. */
const meta: Meta<typeof Progress> = {
  title: 'Datos/Progress',
  component: Progress,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Progress>;

export const ConSuTexto: Story = {
  name: 'Con su texto',
  render: () => (
    <Field className="w-80">
      <FieldTitle>
        Subiendo contactos
        <span className="ml-auto tabular-nums">66 %</span>
      </FieldTitle>
      <Progress aria-label="Subiendo contactos" value={66} />
    </Field>
  ),
};

/** `mark`: una raya donde se debería estar, para ver de un vistazo si se va por delante o por detrás. Qué es se escribe al lado. */
export const ConUnaMarca: Story = {
  name: 'Con una marca',
  render: () => (
    <Field className="w-80">
      <FieldTitle>
        Ganado este mes
        <span className="ml-auto tabular-nums">24.600 € de 60.000 €</span>
      </FieldTitle>
      <Progress aria-label="Ganado este mes" value={41} mark={52} />
      <FieldDescription>Hoy tocaría llevar 31.200 €.</FieldDescription>
    </Field>
  ),
};
