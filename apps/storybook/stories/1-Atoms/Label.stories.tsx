import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox, Label } from '@autonexhub/react';

/** El nombre de un campo: al pulsarlo se va al campo. En un formulario se usa `FieldLabel`, dentro de `Field`. */
const meta: Meta<typeof Label> = {
  title: '1-Atoms/Label',
  component: Label,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Label>;

export const ConSuCampo: Story = {
  name: 'Con su campo',
  render: () => (
    <div className="flex items-center gap-2">
      <Checkbox id="condiciones" />
      <Label htmlFor="condiciones">Acepto las condiciones</Label>
    </div>
  ),
};
