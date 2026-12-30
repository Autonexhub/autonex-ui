import type { Meta, StoryObj } from '@storybook/react-vite';
import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from '@autonexhub/react';
import { CheckCircle, Info, Warning, XCircle } from '@phosphor-icons/react';

/**
 * Aviso en banda, entero en el color suave de lo que pasa y sin borde: icono y título en el color, explicación en el
 * color del texto. El icono va como primer hijo y relleno; `AlertAction` es el hueco del botón, arriba a la derecha. Si algo no ha
 * cargado, `LoadError`.
 */
const meta: Meta<typeof Alert> = {
  title: 'Avisos y ventanas/Alert',
  component: Alert,
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'warning', 'destructive', 'success'],
      table: { defaultValue: { summary: 'default' } },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Alert>;

const avisos = [
  { variant: 'warning', Icon: Warning, title: 'Revisa los datos', text: 'Falta el NIF del cliente.' },
  { variant: 'destructive', Icon: XCircle, title: 'No se ha podido cobrar', text: 'El banco ha devuelto el recibo.' },
  { variant: 'success', Icon: CheckCircle, title: 'Cambios guardados', text: 'Ya se ven en la ficha del cliente.' },
  { variant: 'default', Icon: Info, title: 'Solo administradores', text: 'Esta sección no la ve el resto del equipo.' },
] as const;

export const Variantes: Story = {
  render: () => (
    <div className="flex max-w-md flex-col gap-3">
      {avisos.map(({ variant, Icon, title, text }) => (
        <Alert key={variant} variant={variant}>
          <Icon weight="fill" />
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{text}</AlertDescription>
        </Alert>
      ))}
    </div>
  ),
};

export const ConAccion: Story = {
  name: 'Con acción',
  render: () => (
    <Alert variant="warning" className="max-w-md">
      <Warning weight="fill" />
      <AlertTitle>La tarjeta caduca este mes</AlertTitle>
      <AlertDescription>Cámbiala antes del 15 de noviembre para no perder el cobro.</AlertDescription>
      <AlertAction>
        <Button size="xs" variant="outline">Cambiar</Button>
      </AlertAction>
    </Alert>
  ),
};
