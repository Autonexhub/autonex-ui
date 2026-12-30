import type { Meta, StoryObj } from '@storybook/react-vite';
import { AssistantSidePanel, DashboardHomeSkeleton } from '@autonexhub/react';
import { AppShellFrame } from './AppShellFrame';
import { ConversationsPage } from './ConversationsPage';
import { hilo, TURNOS } from '../assistant-mocks';
import { hovered } from '../open-story';

const noop = () => undefined;

const meta: Meta<typeof AppShellFrame> = {
  title: 'Estructura/AppShell',
  component: AppShellFrame,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    controls: { disable: true },
    docs: {
      story: { inline: false, height: '720px' },
      description: {
        component: `
El armazón de la app: las barras y Rambo se apoyan en el gris y la página es la única tarjeta blanca. Aquí funciona de
verdad: cambia de sección, suelta la segunda barra o abre Rambo.

- **\`AppSidebar\`**, las dos barras: las secciones y, si la sección tiene tres páginas o más, sus páginas.
  Con \`open\` la segunda está fijada y la página le hace sitio; sin él, sale encima al pasar por una sección.
- **La miga** dice dónde estás y, en Agentes, deja cambiar de agente.
- **Las acciones** (\`actions\`), siempre a la derecha y en este orden: buscar, probar, publicar y Rambo.
- **La página** es lo único que se desplaza. Las páginas a toda altura (bandeja, tablero) usan \`h-full\`, nunca \`100vh\`.
- **Una pantalla de dentro** (una ficha, un editor) sube sobre su página al entrar y se va al volver. Con \`path\`, la
  dirección de la pantalla, lo hace solo, y al cambiar de pantalla vuelve arriba.
- **Rambo** (\`assistantPanel\`) hace sitio, no tapa. La app suelta la segunda barra al abrirlo y, al cerrarlo, la deja como estaba.

En el móvil, el botón de la cabecera abre las dos barras en un panel, que se cierra al ir a una página.
        `,
      },
    },
  },
  args: { children: <ConversationsPage /> },
};

export default meta;
type Story = StoryObj<typeof AppShellFrame>;

export const Completo: Story = {};

export const ListaSuelta: Story = {
  name: 'Con la segunda barra suelta',
  args: { page: 'Contactos', entity: 'Lucía Ferrer', open: false, children: undefined },
  ...hovered('Clientes'),
};

/** Con `loading` en `AppSidebar`, hasta que se sabe qué secciones tiene quien entra. */
export const MenuCargando: Story = {
  name: 'Mientras carga el menú',
  args: { loading: true, children: <DashboardHomeSkeleton /> },
};

export const Ajustes: Story = {
  args: { page: 'Equipo', children: undefined },
};

export const VariosAgentes: Story = {
  name: 'Con varios agentes',
  args: { page: 'Base de conocimientos', agents: true, children: undefined },
};

/** Con `impersonating`, quien entra a ver el panel de un cliente lo tiene siempre a la vista, y sale desde ahí. */
export const PanelDeOtra: Story = {
  name: 'Al ver el panel de otra organización',
  args: { viewing: 'Gimnasio Norte' },
};

export const ConRambo: Story = {
  name: 'Con Rambo abierto',
  args: {
    open: false,
    assistantOpen: true,
    assistantPanel: (close) => (
      <AssistantSidePanel
        orgName="Gimnasio Norte"
        active
        messages={hilo(TURNOS.busca)}
        onSend={noop}
        onReset={noop}
        onOpenChats={noop}
        onClose={close}
      />
    ),
  },
};
