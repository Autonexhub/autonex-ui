import type { Meta, StoryObj } from '@storybook/react-vite';
import { Badge, Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@autonexhub/react';

const meta: Meta<typeof Card> = {
  title: 'Datos/Card',
  component: Card,
  tags: ['autodocs'],
  argTypes: {
    size: { control: 'inline-radio', options: ['default', 'sm'], description: '`sm` para tarjetas pequeñas o muchas juntas.' },
  },
  parameters: {
    docs: {
      description: {
        component:
          'La tarjeta de shadcn/ui, sin cambios. Título y descripción van en `CardHeader`, el botón o la etiqueta de la esquina en `CardAction`, lo demás en `CardContent` y los botones en `CardFooter`. ' +
          'El margen lo ponen esas piezas, no la tarjeta. Una cifra suelta es `StatCard`; una gráfica, `ChartCard`, y una tabla con marco, `TableCard`.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Card>;

export const Completa: Story = {
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Agente de voz</CardTitle>
        <CardDescription>Atiende las llamadas entrantes a cualquier hora.</CardDescription>
        <CardAction>
          <Badge variant="success">Activo</Badge>
        </CardAction>
      </CardHeader>
      <CardContent>Hoy ha cogido 47 llamadas, de 3 minutos y 24 segundos de media.</CardContent>
      <CardFooter className="gap-2">
        <Button>Ver llamadas</Button>
        <Button variant="outline">Configurar</Button>
      </CardFooter>
    </Card>
  ),
};

export const Pequena: Story = {
  name: 'Pequeña',
  render: () => (
    <Card size="sm" className="w-80">
      <CardHeader>
        <CardTitle>Horario de atención</CardTitle>
        <CardDescription>De lunes a viernes, de 9:00 a 20:00</CardDescription>
      </CardHeader>
    </Card>
  ),
};
