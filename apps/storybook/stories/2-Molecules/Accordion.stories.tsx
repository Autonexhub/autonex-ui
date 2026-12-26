import type { Meta, StoryObj } from '@storybook/react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@autonexhub/react';

/** Bloques seguidos que se abren y se cierran. Ocupa el ancho de donde esté. */
const meta: Meta<typeof Accordion> = {
  title: '2-Molecules/Accordion',
  component: Accordion,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof Accordion>;

const PREGUNTAS = [
  { value: 'cita', pregunta: '¿Cómo cambio una cita?', respuesta: 'Escríbenos por WhatsApp o llámanos. El agente te propone los huecos libres y la cambia al momento.' },
  { value: 'pago', pregunta: '¿Cómo se paga?', respuesta: 'En recepción, con tarjeta o en efectivo. Los bonos se pueden domiciliar.' },
  { value: 'anular', pregunta: '¿Puedo anular?', respuesta: 'Sí, sin coste hasta 24 horas antes.' },
];

const bloques = PREGUNTAS.map(({ value, pregunta, respuesta }) => (
  <AccordionItem key={value} value={value}>
    <AccordionTrigger>{pregunta}</AccordionTrigger>
    <AccordionContent>{respuesta}</AccordionContent>
  </AccordionItem>
));

/** Con `type="single"`, al abrir uno se cierra el otro. Con `collapsible` se pueden cerrar todos. */
export const UnoCadaVez: Story = {
  name: 'Uno cada vez',
  render: () => (
    <Card className="w-96">
      <CardHeader>
        <CardTitle>Preguntas frecuentes</CardTitle>
        <CardDescription>Lo que más preguntan los clientes.</CardDescription>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible defaultValue="cita">
          {bloques}
        </Accordion>
      </CardContent>
    </Card>
  ),
};

/** Con `type="multiple"`, cada uno va por su cuenta. */
export const Varios: Story = {
  name: 'Varios a la vez',
  render: () => (
    <Accordion type="multiple" defaultValue={['cita', 'pago']} className="w-96">
      {bloques}
    </Accordion>
  ),
};
