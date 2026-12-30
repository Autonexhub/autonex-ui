import type { Meta, StoryObj } from '@storybook/react-vite';
import { ConversationsPage } from './ConversationsPage';

/**
 * La página de un listado, de arriba abajo:
 *
 * 1. `Page`: el título, una frase y, a la derecha, sus acciones. Pone los márgenes.
 * 2. `Tabs`, si la página tiene secciones, en `tabs` de `Page`.
 * 3. `FilterBar`: buscador y filtros, con `ColumnManager` al final de la fila.
 * 4. `ResponsiveList`: la tabla, o fichas en el móvil. Trae el orden, las casillas, la carga y el vacío. Un botón dentro
 *    de la fila, como la estrella, para el clic (`stopPropagation`): si no, la abriría.
 * 5. `ListPagination`, si la lista llega por páginas.
 *
 * Todas las páginas van dentro de `AppShell`.
 */
const meta: Meta<typeof ConversationsPage> = {
  title: 'Estructura/ListPage',
  component: ConversationsPage,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen', controls: { disable: true } },
};
export default meta;
type Story = StoryObj<typeof ConversationsPage>;

export const Pagina: Story = { name: 'Página' };

/** Al marcar una fila, la barra de filtros deja su sitio a lo que se puede hacer con las elegidas. «Eliminar» va en rojo y pregunta antes. */
export const ConFilasElegidas: Story = { name: 'Con filas elegidas', args: { initialSelected: [2, 3] } };
