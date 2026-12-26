import type { Meta, StoryObj } from '@storybook/react';
import { ConversationsPage } from './ConversationsPage';

/**
 * La página de un listado, de arriba abajo:
 *
 * 1. El título y una frase.
 * 2. `Tabs` con `variant="line"`, si la página tiene secciones.
 * 3. `FilterBar`: buscador, filtros y «Vista», con el orden y las columnas.
 * 4. `ResponsiveList`: la tabla, o fichas en el móvil. Trae el orden, las casillas, la carga y el vacío. Un botón dentro
 *    de la fila, como la estrella, para el clic (`stopPropagation`): si no, la abriría.
 *
 * Todas las páginas van dentro de `AppShell`.
 */
const meta: Meta<typeof ConversationsPage> = {
  title: '4-Templates/ListPage',
  component: ConversationsPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
};
export default meta;
type Story = StoryObj<typeof ConversationsPage>;

export const Pagina: Story = { name: 'Página' };

/** Al marcar una fila, la barra de filtros deja su sitio a lo que se puede hacer con las elegidas. */
export const ConFilasElegidas: Story = { name: 'Con filas elegidas', args: { initialSelected: [2, 3] } };
