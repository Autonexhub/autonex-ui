import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field, FieldGroup, FieldTitle, Slider } from '@autonexhub/react';

/** Elegir un valor aproximado arrastrando. Si hace falta la cifra exacta, `Input`. */
const meta: Meta<typeof Slider> = {
  title: 'Formularios/Slider',
  component: Slider,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Slider>;

function Ajuste({ titulo, texto, inicial, ...props }: { titulo: string; texto: (v: number[]) => string; inicial: number[] } & ComponentProps<typeof Slider>) {
  const [valor, setValor] = useState(inicial);
  return (
    <Field data-disabled={props.disabled}>
      <FieldTitle>
        {titulo}
        <span className="ml-auto text-muted-foreground tabular-nums">{texto(valor)}</span>
      </FieldTitle>
      <Slider aria-label={titulo} value={valor} onValueChange={setValor} {...props} />
    </Field>
  );
}

/** Con dos valores elige un intervalo. */
export const Estados: Story = {
  render: () => (
    <FieldGroup className="w-80">
      <Ajuste titulo="Velocidad al hablar" texto={([v]) => `${v} %`} inicial={[80]} step={5} />
      <Ajuste titulo="Duración de la llamada" texto={([de, a]) => `de ${de} a ${a} min`} inicial={[2, 15]} max={30} />
      <Ajuste titulo="Volumen" texto={([v]) => `${v} %`} inicial={[50]} disabled />
    </FieldGroup>
  ),
};
