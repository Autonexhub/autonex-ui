import { Fragment } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScrollArea, ScrollBar, Separator } from '@autonexhub/react';

/** Una lista o una fila que no cabe y se desplaza por dentro. La barra sale al pasar el ratón. */
const meta: Meta<typeof ScrollArea> = {
  title: 'Estructura/ScrollArea',
  component: ScrollArea,
  tags: ['autodocs'],
};
export default meta;
type Story = StoryObj<typeof ScrollArea>;

const SERVICIOS = [
  'Aquagym', 'Bono de diez sesiones', 'Clase de prueba', 'Entrenamiento personal', 'Fisioterapia', 'Masaje deportivo', 'Matrícula',
  'Nutrición', 'Pádel', 'Piscina', 'Pilates', 'Sauna', 'Sesión de spinning', 'Yoga',
];

/** Necesita un alto fijo. */
export const Vertical: Story = {
  render: () => (
    <ScrollArea className="h-72 w-56 rounded-2xl border">
      <div className="p-4">
        <h4 className="mb-4 text-sm leading-none font-medium">Servicios</h4>
        {SERVICIOS.map((servicio) => (
          <Fragment key={servicio}>
            <div className="text-sm">{servicio}</div>
            <Separator className="my-2" />
          </Fragment>
        ))}
      </div>
    </ScrollArea>
  ),
};

/** De lado hay que poner también su barra, `ScrollBar`. */
export const Horizontal: Story = {
  render: () => (
    <ScrollArea className="w-96 rounded-2xl border whitespace-nowrap">
      <div className="flex w-max gap-4 p-4">
        {['Recepción', 'Sala de máquinas', 'Piscina', 'Vestuarios', 'Pistas de pádel'].map((foto) => (
          <figure key={foto} className="flex w-32 shrink-0 flex-col gap-2">
            <div className="aspect-[3/4] rounded-2xl bg-muted" />
            <figcaption className="text-xs text-muted-foreground">{foto}</figcaption>
          </figure>
        ))}
      </div>
      <ScrollBar orientation="horizontal" />
    </ScrollArea>
  ),
};
