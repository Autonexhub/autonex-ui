import type { Meta, StoryObj } from '@storybook/react-vite';
import { RecordColumns } from '@autonexhub/react';
import { AppShellFrame } from './AppShellFrame';

/**
 * La página de una sola cosa: un contacto, un negocio, un candidato. Se monta con `RecordColumns`:
 *
 * 1. **A la izquierda, quién es.** Una tarjeta con su nombre, que es el título de la página, en qué punto está y sus datos
 *    (`DataList`). Sus acciones, en el menú de la esquina.
 * 2. **En el centro, lo que toca hacer y lo que ha pasado.** Primero la decisión: la etapa o el resumen. Debajo, la
 *    actividad.
 * 3. **A la derecha, lo que cuelga de ella**, una tarjeta por cosa: negocios, tareas, listas.
 *
 * Cada columna se desplaza por su lado y llega hasta la línea de la cabecera. Su ancho se cambia arrastrando la línea que
 * las separa; con doble clic vuelve al del principio. Si no caben las tres, la tercera baja debajo de la primera, y en el
 * móvil va una debajo de otra. Mientras carga, `ContactRecordSkeleton` ocupa las mismas columnas.
 *
 * Todas van dentro de `AppShell`: la miga dice de quién es la ficha y lleva de vuelta a su lista.
 */
const meta: Meta<typeof RecordColumns> = {
  title: 'Estructura/Ficha',
  component: RecordColumns,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { story: { inline: false, height: '760px' } } },
};
export default meta;
type Story = StoryObj;

export const DeUnContacto: Story = {
  name: 'De un contacto',
  render: () => <AppShellFrame page="Contactos" entity="Lucía Ferrer" open={false} />,
};

/** Con etapas: van lo primero del centro, con el botón de la siguiente. */
export const DeUnNegocio: Story = {
  name: 'De un negocio',
  render: () => <AppShellFrame page="Negocios" entity="Bono anual" open={false} />,
};

/** Con más apartados de los que caben en tres columnas: `Page`, con sus acciones y sus pestañas. */
export const DeUnCliente: Story = {
  name: 'De un cliente, con pestañas',
  render: () => <AppShellFrame page="Organizaciones" entity="Gimnasio Norte" open={false} />,
};
