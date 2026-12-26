import type { Meta, StoryObj } from '@storybook/react';
import { Field, FieldLabel, Progress } from '@autonexhub/react';

/** Cuánto falta de algo que se sabe cuánto dura: una subida, un pack de minutos. Si no se sabe, `Spinner`. */
const meta: Meta<typeof Progress> = {
  title: '1-Atoms/Progress',
  component: Progress,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Progress>;

export const ConSuTexto: Story = {
  name: 'Con su texto',
  render: () => (
    <Field className="w-80">
      <FieldLabel htmlFor="subida">
        Subiendo contactos
        <span className="ml-auto tabular-nums">66 %</span>
      </FieldLabel>
      <Progress id="subida" value={66} />
    </Field>
  ),
};
